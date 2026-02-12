import { TeamRegistration, EventId } from "./types";
import { supabase } from "./supabaseConfig";

// Storage key for local data (fallback)
const STORAGE_KEY = "nsd_2026_registrations";
const TABLE_NAME = "team_registrations";

/**
 * Helper to get all registrations from local storage (fallback)
 */
const getLocalData = (): TeamRegistration[] => {
  const data = localStorage.getItem(STORAGE_KEY);
  return data ? JSON.parse(data) : [];
};

/**
 * Helper to save registrations to local storage (fallback)
 */
const saveLocalData = (data: TeamRegistration[]) => {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(data));
};

/**
 * Check if Supabase is properly configured
 */
const isSupabaseConfigured = (): boolean => {
  return (
    import.meta.env.VITE_SUPABASE_URL &&
    import.meta.env.VITE_SUPABASE_ANON_KEY &&
    !import.meta.env.VITE_SUPABASE_URL.includes("placeholder")
  );
};

export const registerTeam = async (
  data: Omit<TeamRegistration, "team_code">,
  prefix: string,
): Promise<TeamRegistration> => {
  try {
    if (isSupabaseConfigured()) {
      // Get all registrations for this event to calculate team code
      const { data: existingRegs, error: fetchError } = await supabase
        .from(TABLE_NAME)
        .select("team_code")
        .eq("event_id", data.event_id);

      if (fetchError) throw fetchError;

      // Calculate next team code
      const eventCount = existingRegs?.length ?? 0;
      const nextNumber = eventCount + 1;
      const teamCode = `${prefix}${nextNumber.toString().padStart(3, "0")}`;

      // Insert new registration
      const newRegistration: TeamRegistration = {
        ...data,
        team_code: teamCode,
      };

      const { data: insertedData, error: insertError } = await supabase
        .from(TABLE_NAME)
        .insert([newRegistration])
        .select()
        .single();

      if (insertError) throw insertError;

      return insertedData as TeamRegistration;
    } else {
      // Fallback to local storage
      return registerTeamLocal(data, prefix);
    }
  } catch (error) {
    console.error("Supabase error, falling back to local storage:", error);
    return registerTeamLocal(data, prefix);
  }
};

/**
 * Register team to local storage (fallback)
 */
const registerTeamLocal = (
  data: Omit<TeamRegistration, "team_code">,
  prefix: string,
): TeamRegistration => {
  const registrations = getLocalData();

  // Calculate next team code
  const eventRegistrations = registrations.filter(
    (r) => r.event_id === data.event_id,
  );
  const nextNumber = eventRegistrations.length + 1;
  const teamCode = `${prefix}${nextNumber.toString().padStart(3, "0")}`;

  // Prepare new record
  const newRegistration: TeamRegistration = {
    ...data,
    id: crypto.randomUUID(),
    team_code: teamCode,
    created_at: new Date().toISOString(),
  };

  // Save to storage
  registrations.push(newRegistration);
  saveLocalData(registrations);

  return newRegistration;
};

export const getAllRegistrations = async (): Promise<TeamRegistration[]> => {
  try {
    if (isSupabaseConfigured()) {
      const { data, error } = await supabase
        .from(TABLE_NAME)
        .select("*")
        .order("created_at", { ascending: false });

      if (error) throw error;

      return (data as TeamRegistration[]) || [];
    } else {
      // Fallback to local storage
      return getAllRegistrationsLocal();
    }
  } catch (error) {
    console.error("Supabase error, falling back to local storage:", error);
    return getAllRegistrationsLocal();
  }
};

/**
 * Get all registrations from local storage (fallback)
 */
const getAllRegistrationsLocal = (): TeamRegistration[] => {
  const data = getLocalData();

  return data.sort((a, b) => {
    return (
      new Date(b.created_at || "").getTime() -
      new Date(a.created_at || "").getTime()
    );
  });
};

export const deleteTeamRegistration = async (
  registrationId: string,
): Promise<void> => {
  try {
    if (isSupabaseConfigured()) {
      const { error } = await supabase
        .from(TABLE_NAME)
        .delete()
        .eq("id", registrationId);

      if (error) throw error;
    } else {
      // Fallback to local storage
      deleteTeamRegistrationLocal(registrationId);
    }
  } catch (error) {
    console.error("Supabase error, falling back to local storage:", error);
    deleteTeamRegistrationLocal(registrationId);
  }
};

/**
 * Delete team registration from local storage (fallback)
 */
const deleteTeamRegistrationLocal = (registrationId: string): void => {
  const registrations = getLocalData();
  const filteredRegistrations = registrations.filter(
    (r) => r.id !== registrationId,
  );
  saveLocalData(filteredRegistrations);
};

export const getRegistrationsByEvent = async (
  eventId: EventId,
): Promise<TeamRegistration[]> => {
  try {
    if (isSupabaseConfigured()) {
      const { data, error } = await supabase
        .from(TABLE_NAME)
        .select("*")
        .eq("event_id", eventId)
        .order("team_code", { ascending: true });

      if (error) throw error;

      return (data as TeamRegistration[]) || [];
    } else {
      // Fallback to local storage
      return getRegistrationsByEventLocal(eventId);
    }
  } catch (error) {
    console.error("Supabase error, falling back to local storage:", error);
    return getRegistrationsByEventLocal(eventId);
  }
};

/**
 * Get registrations by event from local storage (fallback)
 */
const getRegistrationsByEventLocal = (eventId: EventId): TeamRegistration[] => {
  const data = getLocalData();
  return data
    .filter((r) => r.event_id === eventId)
    .sort((a, b) => a.team_code.localeCompare(b.team_code));
};
