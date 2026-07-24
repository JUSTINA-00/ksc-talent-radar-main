import { createFileRoute, Link } from "@tanstack/react-router";
import { useEffect, useState } from "react";
import { useForm, useFieldArray } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { ArrowLeft, Plus, Trash2, Upload, CheckCircle2 } from "lucide-react";
import { toast } from "sonner";

import {
  SKILL_SETS,
  CONFIDENCE_LEVELS,
  profileFormSchema,
  type ProfileFormValues,
} from "@/lib/profileData";
import { useCandidateProfile, useSaveCandidateProfile, uploadCandidateCv } from "@/lib/profileApi";

import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Label } from "@/components/ui/label";
import { Checkbox } from "@/components/ui/checkbox";
import { Slider } from "@/components/ui/slider";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";

export const Route = createFileRoute("/profile")({
  head: () => ({
    meta: [
      { title: "Build Your Profile — RADIX Talent Match" },
      { name: "description", content: "Build a candidate profile for RADIX Talent Match." },
    ],
  }),
  component: ProfileBuilder,
});

const EMPTY_VALUES: ProfileFormValues = {
  name: "",
  email: "",
  education: "",
  skills: [],
  hackathons: [],
  internships: [],
  certifications: [],
  preferred_roles: [],
};

function ProfileBuilder() {
  const [lookupEmail, setLookupEmail] = useState("");
  const [activeEmail, setActiveEmail] = useState<string | undefined>(undefined);
  const [cvFile, setCvFile] = useState<File | null>(null);
  const [cvUrl, setCvUrl] = useState<string | null>(null);

  const { data: existingProfile, isLoading: isLoadingProfile } = useCandidateProfile(activeEmail);
  const saveMutation = useSaveCandidateProfile();

  const form = useForm<ProfileFormValues>({
    resolver: zodResolver(profileFormSchema),
    defaultValues: EMPTY_VALUES,
  });

  const hackathons = useFieldArray({ control: form.control, name: "hackathons" });
  const internships = useFieldArray({ control: form.control, name: "internships" });

  // Pre-fill the form once a saved profile is found for the looked-up email.
  useEffect(() => {
    if (existingProfile) {
      form.reset({
        name: existingProfile.name,
        email: existingProfile.email,
        education: existingProfile.education ?? "",
        skills: existingProfile.skills,
        hackathons: existingProfile.hackathons,
        internships: existingProfile.internships,
        certifications: existingProfile.certifications,
        preferred_roles: existingProfile.preferred_roles,
      });
      setCvUrl(existingProfile.cv_file_url ?? null);
    }
  }, [existingProfile, form]);

  const watchedSkills = form.watch("skills");
  const watchedCerts = form.watch("certifications");
  const watchedRoles = form.watch("preferred_roles");

  function toggleSkill(skillSetId: number, skillSetName: string, checked: boolean) {
    const current = form.getValues("skills");
    if (checked) {
      form.setValue(
        "skills",
        [
          ...current,
          {
            skill_set_id: skillSetId,
            skill_set_name: skillSetName,
            level: 5,
            confidence: "medium" as const,
          },
        ],
        { shouldValidate: true },
      );
    } else {
      form.setValue(
        "skills",
        current.filter((s) => s.skill_set_id !== skillSetId),
        { shouldValidate: true },
      );
    }
  }

  function updateSkillLevel(skillSetId: number, level: number) {
    const current = form.getValues("skills");
    form.setValue(
      "skills",
      current.map((s) => (s.skill_set_id === skillSetId ? { ...s, level } : s)),
      { shouldValidate: true },
    );
  }

  function updateSkillConfidence(
    skillSetId: number,
    confidence: (typeof CONFIDENCE_LEVELS)[number],
  ) {
    const current = form.getValues("skills");
    form.setValue(
      "skills",
      current.map((s) => (s.skill_set_id === skillSetId ? { ...s, confidence } : s)),
      { shouldValidate: true },
    );
  }

  function addTag(field: "certifications" | "preferred_roles", value: string) {
    const trimmed = value.trim();
    if (!trimmed) return;
    const current = form.getValues(field);
    if (current.includes(trimmed)) return;
    form.setValue(field, [...current, trimmed], { shouldValidate: true });
  }

  function removeTag(field: "certifications" | "preferred_roles", value: string) {
    const current = form.getValues(field);
    form.setValue(
      field,
      current.filter((v) => v !== value),
      { shouldValidate: true },
    );
  }

  async function onSubmit(values: ProfileFormValues) {
    try {
      let uploadedUrl = cvUrl;
      if (cvFile) {
        uploadedUrl = await uploadCandidateCv(cvFile, values.email);
        setCvUrl(uploadedUrl);
      }

      await saveMutation.mutateAsync({
        ...values,
        cv_file_url: uploadedUrl,
      });

      setActiveEmail(values.email);
      toast.success("Profile saved");
    } catch (err) {
      console.error(err);
      toast.error("Couldn't save your profile. Check the console for details.");
    }
  }

  return (
    <div className="min-h-screen bg-background">
      <header className="border-b border-border bg-card">
        <div className="mx-auto max-w-3xl px-4 py-8">
          <Link
            to="/"
            className="mb-4 inline-flex items-center gap-1 text-sm text-muted-foreground hover:text-foreground"
          >
            <ArrowLeft className="h-3.5 w-3.5" /> Back
          </Link>
          <h1 className="font-heading text-2xl font-semibold tracking-tight text-foreground">
            Build Your Profile
          </h1>
          <p className="mt-2 text-sm text-muted-foreground">
            Rate yourself across the 12 RADIX skillsets, add hackathons, certifications, and
            preferred roles. Talent Check and Skill Matching use this profile directly.
          </p>
        </div>
      </header>

      <main className="mx-auto max-w-3xl space-y-6 px-4 py-8">
        {/* Load an existing profile by email */}
        <Card>
          <CardHeader>
            <CardTitle className="text-base">Already started?</CardTitle>
          </CardHeader>
          <CardContent className="flex flex-wrap items-end gap-3">
            <div className="min-w-[240px] flex-1">
              <Label htmlFor="lookup-email">Load by email</Label>
              <Input
                id="lookup-email"
                type="email"
                placeholder="you@example.com"
                value={lookupEmail}
                onChange={(e) => setLookupEmail(e.target.value)}
              />
            </div>
            <Button
              type="button"
              variant="outline"
              disabled={!lookupEmail.trim() || isLoadingProfile}
              onClick={() => setActiveEmail(lookupEmail.trim())}
            >
              {isLoadingProfile ? "Loading…" : "Load profile"}
            </Button>
            {existingProfile && (
              <span className="inline-flex items-center gap-1 text-sm text-[#16a34a]">
                <CheckCircle2 className="h-4 w-4" /> Loaded {existingProfile.name}
              </span>
            )}
          </CardContent>
        </Card>

        <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-6">
          {/* Basic details */}
          <Card>
            <CardHeader>
              <CardTitle className="text-base">Basic details</CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <div>
                <Label htmlFor="name">Full name</Label>
                <Input id="name" {...form.register("name")} />
                {form.formState.errors.name && (
                  <p className="mt-1 text-[0.8rem] font-medium text-destructive">
                    {form.formState.errors.name.message}
                  </p>
                )}
              </div>
              <div>
                <Label htmlFor="email">Email</Label>
                <Input id="email" type="email" {...form.register("email")} />
                {form.formState.errors.email && (
                  <p className="mt-1 text-[0.8rem] font-medium text-destructive">
                    {form.formState.errors.email.message}
                  </p>
                )}
              </div>
              <div>
                <Label htmlFor="education">Education</Label>
                <Textarea
                  id="education"
                  placeholder="e.g. B.Tech CSE, Karunya Institute of Technology and Sciences, 2026"
                  {...form.register("education")}
                />
              </div>
              <div>
                <Label htmlFor="cv">Resume / CV</Label>
                <div className="flex items-center gap-3">
                  <Input
                    id="cv"
                    type="file"
                    accept=".pdf,.doc,.docx"
                    onChange={(e) => setCvFile(e.target.files?.[0] ?? null)}
                  />
                  <Upload className="h-4 w-4 shrink-0 text-muted-foreground" />
                </div>
                {cvUrl && !cvFile && (
                  <a
                    href={cvUrl}
                    target="_blank"
                    rel="noreferrer"
                    className="mt-1 inline-block text-xs text-primary underline"
                  >
                    View current CV
                  </a>
                )}
              </div>
            </CardContent>
          </Card>

          {/* Skills */}
          <Card>
            <CardHeader>
              <CardTitle className="text-base">Skills — rate yourself across all 12</CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              {form.formState.errors.skills && (
                <p className="text-[0.8rem] font-medium text-destructive">
                  {form.formState.errors.skills.message as string}
                </p>
              )}
              {SKILL_SETS.map((skillSet) => {
                const current = watchedSkills.find((s) => s.skill_set_id === skillSet.skill_set_id);
                const checked = !!current;
                return (
                  <div key={skillSet.skill_set_id} className="rounded-lg border border-border p-3">
                    <div className="flex items-center gap-2">
                      <Checkbox
                        id={`skill-${skillSet.skill_set_id}`}
                        checked={checked}
                        onCheckedChange={(v) =>
                          toggleSkill(skillSet.skill_set_id, skillSet.skill_set_name, !!v)
                        }
                      />
                      <Label
                        htmlFor={`skill-${skillSet.skill_set_id}`}
                        className="cursor-pointer font-normal"
                      >
                        {skillSet.skill_set_name}
                      </Label>
                    </div>
                    {checked && current && (
                      <div className="mt-3 flex items-center gap-4 pl-6">
                        <div className="flex-1">
                          <div className="mb-1 flex justify-between text-xs text-muted-foreground">
                            <span>Level</span>
                            <span>{current.level}/10</span>
                          </div>
                          <Slider
                            min={1}
                            max={10}
                            step={1}
                            value={[current.level]}
                            onValueChange={([v]) => updateSkillLevel(skillSet.skill_set_id, v)}
                          />
                        </div>
                        <Select
                          value={current.confidence}
                          onValueChange={(v) =>
                            updateSkillConfidence(
                              skillSet.skill_set_id,
                              v as (typeof CONFIDENCE_LEVELS)[number],
                            )
                          }
                        >
                          <SelectTrigger className="w-32">
                            <SelectValue />
                          </SelectTrigger>
                          <SelectContent>
                            {CONFIDENCE_LEVELS.map((c) => (
                              <SelectItem key={c} value={c}>
                                {c}
                              </SelectItem>
                            ))}
                          </SelectContent>
                        </Select>
                      </div>
                    )}
                  </div>
                );
              })}
            </CardContent>
          </Card>

          {/* Hackathons */}
          <Card>
            <CardHeader>
              <CardTitle className="text-base">Hackathons</CardTitle>
            </CardHeader>
            <CardContent className="space-y-3">
              {hackathons.fields.map((field, index) => (
                <div key={field.id} className="flex gap-2">
                  <Input
                    placeholder="Hackathon title"
                    {...form.register(`hackathons.${index}.title` as const)}
                  />
                  <Input
                    placeholder="Description (optional)"
                    {...form.register(`hackathons.${index}.description` as const)}
                  />
                  <Button
                    type="button"
                    variant="ghost"
                    size="icon"
                    onClick={() => hackathons.remove(index)}
                  >
                    <Trash2 className="h-4 w-4" />
                  </Button>
                </div>
              ))}
              <Button
                type="button"
                variant="outline"
                size="sm"
                onClick={() => hackathons.append({ title: "", description: "" })}
              >
                <Plus className="mr-1 h-4 w-4" /> Add hackathon
              </Button>
            </CardContent>
          </Card>

          {/* Internships */}
          <Card>
            <CardHeader>
              <CardTitle className="text-base">Internships</CardTitle>
            </CardHeader>
            <CardContent className="space-y-3">
              {internships.fields.map((field, index) => (
                <div key={field.id} className="flex gap-2">
                  <Input
                    placeholder="Company"
                    {...form.register(`internships.${index}.company` as const)}
                  />
                  <Input
                    placeholder="Role"
                    {...form.register(`internships.${index}.role` as const)}
                  />
                  <Input
                    placeholder="Duration (optional)"
                    {...form.register(`internships.${index}.duration` as const)}
                  />
                  <Button
                    type="button"
                    variant="ghost"
                    size="icon"
                    onClick={() => internships.remove(index)}
                  >
                    <Trash2 className="h-4 w-4" />
                  </Button>
                </div>
              ))}
              <Button
                type="button"
                variant="outline"
                size="sm"
                onClick={() => internships.append({ company: "", role: "", duration: "" })}
              >
                <Plus className="mr-1 h-4 w-4" /> Add internship
              </Button>
            </CardContent>
          </Card>

          {/* Certifications */}
          <TagListCard
            title="Certifications"
            placeholder="e.g. AWS Certified Cloud Practitioner"
            values={watchedCerts}
            onAdd={(v) => addTag("certifications", v)}
            onRemove={(v) => removeTag("certifications", v)}
          />

          {/* Preferred roles */}
          <TagListCard
            title="Preferred roles"
            placeholder="e.g. Software Engineer"
            values={watchedRoles}
            onAdd={(v) => addTag("preferred_roles", v)}
            onRemove={(v) => removeTag("preferred_roles", v)}
          />

          <div className="flex justify-end gap-3">
            <Button type="submit" disabled={saveMutation.isPending}>
              {saveMutation.isPending ? "Saving…" : "Save profile"}
            </Button>
          </div>
        </form>
      </main>
    </div>
  );
}

function TagListCard({
  title,
  placeholder,
  values,
  onAdd,
  onRemove,
}: {
  title: string;
  placeholder: string;
  values: string[];
  onAdd: (value: string) => void;
  onRemove: (value: string) => void;
}) {
  const [draft, setDraft] = useState("");

  function submit() {
    onAdd(draft);
    setDraft("");
  }

  return (
    <Card>
      <CardHeader>
        <CardTitle className="text-base">{title}</CardTitle>
      </CardHeader>
      <CardContent className="space-y-3">
        <div className="flex gap-2">
          <Input
            placeholder={placeholder}
            value={draft}
            onChange={(e) => setDraft(e.target.value)}
            onKeyDown={(e) => {
              if (e.key === "Enter") {
                e.preventDefault();
                submit();
              }
            }}
          />
          <Button type="button" variant="outline" onClick={submit}>
            <Plus className="h-4 w-4" />
          </Button>
        </div>
        <div className="flex flex-wrap gap-2">
          {values.map((v) => (
            <Badge key={v} variant="secondary" className="gap-1">
              {v}
              <button type="button" onClick={() => onRemove(v)} aria-label={`Remove ${v}`}>
                ×
              </button>
            </Badge>
          ))}
        </div>
      </CardContent>
    </Card>
  );
}