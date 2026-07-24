import { useMutation, useQuery, useQueryClient, type UseQueryResult } from "@tanstack/react-query";
import { supabase } from "./supabaseClient";
import { normalizeCandidateProfile, type CandidateProfile } from "./profileData";
 
const TABLE = "candidate_profiles";
const CV_BUCKET = "resumes";
 
/** Load a saved profile by email. Returns null if none exists yet. */
export function useCandidateProfile(
  email: string | undefined,
): UseQueryResult<CandidateProfile | null, Error> {
  return useQuery<CandidateProfile | null, Error>({
    queryKey: ["candidate-profile", email],
    queryFn: async () => {
      if (!email) return null;
      const { data, error } = await supabase
        .from(TABLE)
        .select("*")
        .eq("email", email)
        .maybeSingle();
 
      if (error) throw error;
      if (!data) return null;
      return normalizeCandidateProfile(data);
    },
    enabled: !!email,
    staleTime: 60 * 1000,
    retry: 1,
  });
}
 
/**
 * Save (insert or update) a candidate profile, keyed by email.
 * Upsert keeps this idempotent: re-submitting the form just updates the
 * existing row instead of creating duplicates.
 */
export function useSaveCandidateProfile() {
  const queryClient = useQueryClient();
 
  return useMutation<CandidateProfile, Error, CandidateProfile>({
    mutationFn: async (profile) => {
      const { data, error } = await supabase
        .from(TABLE)
        .upsert(
          {
            name: profile.name,
            email: profile.email,
            education: profile.education ?? "",
            skills: profile.skills,
            hackathons: profile.hackathons,
            internships: profile.internships,
            certifications: profile.certifications,
            preferred_roles: profile.preferred_roles,
            cv_file_url: profile.cv_file_url ?? null,
            updated_at: new Date().toISOString(),
          },
          { onConflict: "email" },
        )
        .select()
        .single();
 
      if (error) throw error;
      return normalizeCandidateProfile(data);
    },
    onSuccess: (saved) => {
      queryClient.setQueryData(["candidate-profile", saved.email], saved);
    },
  });
}
 
/**
 * Upload a resume/CV file to Supabase Storage and return its public URL.
 * Used to populate `cv_file_url` before saving the profile.
 */
export async function uploadCandidateCv(file: File, email: string): Promise<string> {
  const safeEmail = email
    .trim()
    .toLowerCase()
    .replace(/[^a-z0-9@._-]/g, "_");
  const path = `${safeEmail}/${Date.now()}-${file.name}`;
 
  const { error: uploadError } = await supabase.storage.from(CV_BUCKET).upload(path, file, {
    upsert: true,
  });
 
  if (uploadError) throw uploadError;
 
  const { data } = supabase.storage.from(CV_BUCKET).getPublicUrl(path);
  return data.publicUrl;
}