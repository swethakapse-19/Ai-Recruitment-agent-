
import axios from "axios";
import { auth } from "../firebase";

export type UserRole = "candidate" | "recruiter";

export interface BackendUser {
  message: string;
  uid: string;
  email: string | null;
  name: string | null;
  email_verified: boolean;
}

export interface BackendProfile {
  id: number;
  firebase_uid: string;
  email: string;
  full_name: string | null;
  phone: string | null;
  role: string;
  is_active: boolean;
  created_at: string;
  updated_at: string;
}

// Company profile returned by the backend.
export interface CompanyProfile {
  id: number;
  name: string;
  website: string | null;
  industry: string | null;
  description: string | null;
  location: string | null;
  created_by_user_id: number;
  is_active: boolean;
  created_at: string;
  updated_at: string;
}

// Fields that can be updated in a company profile.
export interface CompanyProfileUpdate {
  name?: string | null;
  website?: string | null;
  industry?: string | null;
  description?: string | null;
  location?: string | null;
}

export interface CandidateProfile {
  id: number;
  user_id: number;
  headline: string | null;
  location: string | null;
  experience_years: number | null;
  education: string | null;
  skills: string | null;
  resume_url: string | null;
  summary: string | null;
  is_active: boolean;
  created_at: string;
  updated_at: string;
}

export interface CandidateProfileUpdate {
  headline?: string | null;
  location?: string | null;
  experience_years?: number | null;
  education?: string | null;
  skills?: string | null;
  summary?: string | null;
}

// Resume details returned by the backend.
export interface ResumeResponse {
  id: number;
  candidate_id: number;
  file_name: string;
  file_url: string;
  file_type: string | null;
  extracted_text: string | null;
  parsed_skills: string | null;
  parsed_experience: string | null;
  parsed_education: string | null;
  parsed_projects: string | null;
  is_active: boolean;
  uploaded_at: string;
  updated_at: string;
}

// Education details extracted by AI.
export interface ResumeEducationAnalysis {
  qualification: string;
  institution: string;
  year: string;
}

// Professional experience details extracted by AI.
export interface ResumeExperienceAnalysis {
  role: string;
  company: string;
  duration: string;
  description: string;
}

// Project details extracted by AI.
export interface ResumeProjectAnalysis {
  name: string;
  role: string;
  duration: string;
  description: string;
  technologies: string[];
}

// Complete AI resume analysis response.
export interface ResumeAnalysisResponse {
  message: string;
  resume_id: number;
  summary: string;
  skills: string[];
  education: ResumeEducationAnalysis[];
  experience: ResumeExperienceAnalysis[];
  projects: ResumeProjectAnalysis[];
}

// Configure the backend API URL.
const API = axios.create({
  baseURL:
    import.meta.env.VITE_API_URL ||
    (import.meta.env.PROD
      ? "https://ai-recruitment-agent-api.onrender.com"
      : "http://127.0.0.1:8000"),
  headers: {
    "Content-Type": "application/json",
  },
  timeout: 15000,
});

async function getAuthToken(): Promise<string> {
  const currentUser = auth.currentUser;

  if (!currentUser) {
    throw new Error("Please sign in first.");
  }

  return currentUser.getIdToken();
}

// Verify Firebase authentication with FastAPI.
export async function getCurrentUser(): Promise<BackendUser> {
  try {
    const token = await getAuthToken();

    const response = await API.get<BackendUser>("/auth/me", {
      headers: {
        Authorization: `Bearer ${token}`,
      },
    });

    return response.data;
  } catch (error) {
    if (axios.isAxiosError(error)) {
      const message =
        error.response?.data?.detail ||
        "Unable to verify your account with the backend.";

      throw new Error(message);
    }

    throw error;
  }
}

// Register the user and create their PostgreSQL profile.
export async function registerUser(
  role: UserRole,
  fullName?: string,
  companyName?: string
): Promise<BackendProfile> {
  try {
    const token = await getAuthToken();

    const response = await API.post<BackendProfile>(
      "/users/register",
      {
        role,
        full_name: fullName || null,
        company_name: companyName || null,
      },
      {
        headers: {
          Authorization: `Bearer ${token}`,
        },
      }
    );

    return response.data;
  } catch (error) {
    if (axios.isAxiosError(error)) {
      const message =
        error.response?.data?.detail ||
        "Unable to register your profile with the backend.";

      throw new Error(message);
    }

    throw error;
  }
}

// Retrieve the existing user's PostgreSQL profile.
export async function getMyProfile(): Promise<BackendProfile> {
  try {
    const token = await getAuthToken();

    const response = await API.get<BackendProfile>("/users/me", {
      headers: {
        Authorization: `Bearer ${token}`,
      },
    });

    return response.data;
  } catch (error) {
    if (axios.isAxiosError(error)) {
      const message =
        error.response?.data?.detail ||
        "Unable to fetch your profile from the backend.";

      throw new Error(message);
    }

    throw error;
  }
}

// Update the logged-in user's profile.
export async function updateMyProfile(
  profileData: {
    full_name?: string | null;
    phone?: string | null;
  }
): Promise<BackendProfile> {
  try {
    const token = await getAuthToken();

    const response = await API.patch<BackendProfile>(
      "/users/me",
      profileData,
      {
        headers: {
          Authorization: `Bearer ${token}`,
        },
      }
    );

    return response.data;
  } catch (error) {
    if (axios.isAxiosError(error)) {
      const message =
        error.response?.data?.detail ||
        "Unable to update your profile.";

      throw new Error(message);
    }

    throw error;
  }
}

// Retrieve the logged-in recruiter's company profile.
export async function getMyCompany(): Promise<CompanyProfile> {
  try {
    const token = await getAuthToken();

    const response = await API.get<CompanyProfile>(
      "/recruiter/company",
      {
        headers: {
          Authorization: `Bearer ${token}`,
        },
      }
    );

    return response.data;
  } catch (error) {
    if (axios.isAxiosError(error)) {
      throw new Error(
        error.response?.data?.detail ||
          "Unable to fetch company profile."
      );
    }

    throw error;
  }
}

// Update the logged-in recruiter's company profile.
export async function updateMyCompany(
  companyData: CompanyProfileUpdate
): Promise<CompanyProfile> {
  try {
    const token = await getAuthToken();

    const response = await API.patch<CompanyProfile>(
      "/recruiter/company",
      companyData,
      {
        headers: {
          Authorization: `Bearer ${token}`,
        },
      }
    );

    return response.data;
  } catch (error) {
    if (axios.isAxiosError(error)) {
      throw new Error(
        error.response?.data?.detail ||
          "Unable to update company profile."
      );
    }

    throw error;
  }
}

// Retrieve the logged-in candidate's professional profile.
export async function getMyCandidateProfile(): Promise<CandidateProfile> {
  try {
    const token = await getAuthToken();

    const response = await API.get<CandidateProfile>(
      "/candidates/me",
      {
        headers: {
          Authorization: `Bearer ${token}`,
        },
      }
    );

    return response.data;
  } catch (error) {
    if (axios.isAxiosError(error)) {
      const message =
        error.response?.data?.detail ||
        "Unable to fetch your professional profile.";

      throw new Error(message);
    }

    throw error;
  }
}

// Update the logged-in candidate's professional profile.
export async function updateMyCandidateProfile(
  profileData: CandidateProfileUpdate
): Promise<CandidateProfile> {
  try {
    const token = await getAuthToken();

    const response = await API.patch<CandidateProfile>(
      "/candidates/me",
      profileData,
      {
        headers: {
          Authorization: `Bearer ${token}`,
        },
      }
    );

    return response.data;
  } catch (error) {
    if (axios.isAxiosError(error)) {
      const message =
        error.response?.data?.detail ||
        "Unable to update your professional profile.";

      throw new Error(message);
    }

    throw error;
  }
}

// Upload or replace the logged-in candidate's resume.
export async function uploadMyResume(
  file: File
): Promise<ResumeResponse> {
  try {
    const token = await getAuthToken();

    const formData = new FormData();
    formData.append("file", file);

    const response = await API.post<ResumeResponse>(
      "/candidates/me/resume",
      formData,
      {
        headers: {
          Authorization: `Bearer ${token}`,
          "Content-Type": "multipart/form-data",
        },
      }
    );

    return response.data;
  } catch (error) {
    if (axios.isAxiosError(error)) {
      throw new Error(
        error.response?.data?.detail ||
          "Unable to upload your resume."
      );
    }

    throw error;
  }
}

// Retrieve the logged-in candidate's resume details.
export async function getMyResume(): Promise<ResumeResponse> {
  try {
    const token = await getAuthToken();

    const response = await API.get<ResumeResponse>(
      "/candidates/me/resume",
      {
        headers: {
          Authorization: `Bearer ${token}`,
        },
      }
    );

    return response.data;
  } catch (error) {
    if (axios.isAxiosError(error)) {
      throw new Error(
        error.response?.data?.detail ||
          "Unable to fetch your resume."
      );
    }

    throw error;
  }
}

// Analyze the logged-in candidate's resume using Gemini AI.
export async function analyzeMyResume(): Promise<ResumeAnalysisResponse> {
  try {
    const token = await getAuthToken();

    const response = await API.post<ResumeAnalysisResponse>(
      "/candidates/me/resume/analyze",
      {},
      {
        timeout: 120000,
        headers: {
          Authorization: `Bearer ${token}`,
        },
      }
    );

    return response.data;
  } catch (error) {
    if (axios.isAxiosError(error)) {
      throw new Error(
        error.response?.data?.detail ||
          "Unable to analyze your resume. Please try again."
      );
    }

    throw error;
  }
}

// Download the logged-in candidate's resume securely.
export async function downloadMyResume(): Promise<Blob> {
  try {
    const token = await getAuthToken();

    const response = await API.get<Blob>(
      "/candidates/me/resume/file",
      {
        responseType: "blob",
        headers: {
          Authorization: `Bearer ${token}`,
        },
      }
    );

    return response.data;
  } catch (error) {
    if (axios.isAxiosError(error)) {
      throw new Error("Unable to download your resume.");
    }

    throw error;
  }
}

// Remove the logged-in candidate's uploaded resume.
export async function removeMyResume(): Promise<{ message: string }> {
  try {
    const token = await getAuthToken();

    const response = await API.delete<{ message: string }>(
      "/candidates/me/resume",
      {
        headers: {
          Authorization: `Bearer ${token}`,
        },
      }
    );

    return response.data;
  } catch (error) {
    if (axios.isAxiosError(error)) {
      const message =
        error.response?.data?.detail ||
        "Unable to remove your resume.";

      throw new Error(message);
    }

    throw error;
  }
}

export type EmploymentType =
  | "full_time"
  | "part_time"
  | "contract"
  | "internship"
  | "remote";

export interface Job {
  id: number;
  title: string;
  description: string;
  requirements: string | null;
  responsibilities: string | null;
  location: string | null;
  employment_type: EmploymentType;
  experience_min: number | null;
  experience_max: number | null;
  salary_min: number | null;
  salary_max: number | null;
  skills_required: string | null;
  status: "draft" | "published" | "closed";
  company_id: number;
  created_by_user_id: number;
  is_active: boolean;
  created_at: string;
  updated_at: string;
}

export type JobInput = {
  title: string;
  description: string;
  requirements?: string | null;
  responsibilities?: string | null;
  location?: string | null;
  employment_type: EmploymentType;
  experience_min?: number | null;
  experience_max?: number | null;
  salary_min?: number | null;
  salary_max?: number | null;
  skills_required?: string | null;
};

export type JobUpdateInput = Partial<JobInput> & {
  status?: "draft" | "published" | "closed";
};

// Request details for AI job description generation.
export interface JobDescriptionGenerateInput {
  title: string;
  employment_type: EmploymentType;
  location?: string | null;
  experience_min?: number | null;
  experience_max?: number | null;
  skills_required?: string | null;
  additional_context?: string | null;
}

// Structured job description returned by Gemini AI.
export interface JobDescriptionGenerateResponse {
  message: string;
  description: string;
  requirements: string;
  responsibilities: string;
  skills_required: string;
}

// Fetch all jobs belonging to the logged-in recruiter's company.
export async function getMyJobs(): Promise<Job[]> {
  const token = await getAuthToken();

  const response = await API.get<Job[]>("/jobs/recruiter/my-jobs", {
    headers: {
      Authorization: `Bearer ${token}`,
    },
  });

  return response.data;
}

// Generate a job description using Gemini AI.
export async function generateJobDescription(
  jobData: JobDescriptionGenerateInput
): Promise<JobDescriptionGenerateResponse> {
  try {
    const token = await getAuthToken();

    const response = await API.post<JobDescriptionGenerateResponse>(
      "/jobs/generate-description",
      jobData,
      {
        timeout: 120000,
        headers: {
          Authorization: `Bearer ${token}`,
        },
      }
    );

    return response.data;
  } catch (error) {
    if (axios.isAxiosError(error)) {
      const message =
        error.response?.data?.detail ||
        "Unable to generate the job description. Please try again.";

      throw new Error(message);
    }

    throw error;
  }
}

// Create a new job.
export async function createJob(jobData: JobInput): Promise<Job> {
  const token = await getAuthToken();

  const response = await API.post<Job>("/jobs/", jobData, {
    headers: {
      Authorization: `Bearer ${token}`,
    },
  });

  return response.data;
}

// Update an existing job.
export async function updateJob(
  jobId: number,
  jobData: JobUpdateInput
): Promise<Job> {
  const token = await getAuthToken();

  const response = await API.patch<Job>(`/jobs/${jobId}`, jobData, {
    headers: {
      Authorization: `Bearer ${token}`,
    },
  });

  return response.data;
}

// Close an existing job.
export async function closeJob(jobId: number): Promise<Job> {
  const token = await getAuthToken();

  const response = await API.delete<Job>(`/jobs/${jobId}`, {
    headers: {
      Authorization: `Bearer ${token}`,
    },
  });

  return response.data;
}

// Fetch published and active jobs for the candidate portal.
export async function getPublishedJobs(): Promise<Job[]> {
  const response = await API.get<Job[]>("/jobs/");
  return response.data;
}

export interface ApplicationCreate {
  job_id: number;
  cover_letter: string | null;
}

export interface ApplicationResponse {
  id: number;
  candidate_id: number;
  job_id: number;
  cover_letter: string | null;
  status: string;
  match_score: number | null;
  recruiter_notes: string | null;
  applied_at: string;
  updated_at: string;
}

// Job details included in a candidate's application history.
export interface CandidateApplicationResponse
  extends ApplicationResponse {
  job: {
    id: number;
    title: string;
    location: string | null;
    employment_type: string;
    company_id: number;
  };
}

// Submit a job application as the logged-in candidate.
export async function submitApplication(
  applicationData: ApplicationCreate
): Promise<ApplicationResponse> {
  const token = await getAuthToken();

  try {
    const response = await API.post<ApplicationResponse>(
      "/applications/",
      applicationData,
      {
        headers: {
          Authorization: `Bearer ${token}`,
        },
      }
    );

    return response.data;
  } catch (error) {
    if (axios.isAxiosError(error)) {
      const message =
        error.response?.data?.detail ||
        "Unable to submit your application.";

      throw new Error(message);
    }

    throw error;
  }
}

// Fetch applications submitted by the logged-in candidate.
export async function getMyApplications(): Promise<
  CandidateApplicationResponse[]
> {
  const token = await getAuthToken();

  try {
    const response = await API.get<CandidateApplicationResponse[]>(
      "/applications/my-applications",
      {
        headers: {
          Authorization: `Bearer ${token}`,
        },
      }
    );

    return response.data;
  } catch (error) {
    if (axios.isAxiosError(error)) {
      const message =
        error.response?.data?.detail ||
        "Unable to load your applications.";

      throw new Error(message);
    }

    throw error;
  }
}

export interface RecruiterApplicationResponse
  extends ApplicationResponse {
  candidate: {
    id: number;
    headline: string | null;
    location: string | null;
    experience_years: number | null;
    education: string | null;
    skills: string | null;
    resume_url: string | null;
    summary: string | null;
  };
  job: {
    id: number;
    title: string;
    location: string | null;
    employment_type: string;
    company_id: number;
  };
}

export type ApplicationStatus =
  | "reviewing"
  | "shortlisted"
  | "rejected"
  | "interview"
  | "hired";

// Fetch applications received by the logged-in recruiter.
export async function getRecruiterApplications(): Promise<
  RecruiterApplicationResponse[]
> {
  const token = await getAuthToken();

  try {
    const response = await API.get<RecruiterApplicationResponse[]>(
      "/applications/recruiter",
      {
        headers: {
          Authorization: `Bearer ${token}`,
        },
      }
    );

    return response.data;
  } catch (error) {
    if (axios.isAxiosError(error)) {
      throw new Error(
        error.response?.data?.detail ||
          "Unable to load recruiter applications."
      );
    }

    throw error;
  }
}

// Update an application's status.
export async function updateApplicationStatus(
  applicationId: number,
  status: ApplicationStatus
): Promise<ApplicationResponse> {
  const token = await getAuthToken();

  try {
    const response = await API.patch<ApplicationResponse>(
      `/applications/${applicationId}/status`,
      { status },
      {
        headers: {
          Authorization: `Bearer ${token}`,
        },
      }
    );

    return response.data;
  } catch (error) {
    if (axios.isAxiosError(error)) {
      throw new Error(
        error.response?.data?.detail ||
          "Unable to update application status."
      );
    }

    throw error;
  }
}

// AI candidate screening result.
export interface CandidateScreeningResult {
  resume_summary: string;
  matched_skills: string[];
  missing_or_unverified_skills: string[];
  relevant_experience: string[];
  relevant_projects: string[];
  evidence_observations: string[];
  human_verification_areas: string[];
  limitations: string;
}

// Complete response returned by the AI screening endpoint.
export interface CandidateScreeningResponse {
  application_id: number;
  candidate_id: number;
  job_id: number;
  job_title: string;
  screening: CandidateScreeningResult;
  notice: string;
}

// Run AI screening for an application.
export async function screenCandidateApplication(
  applicationId: number
): Promise<CandidateScreeningResponse> {
  try {
    const token = await getAuthToken();

    const response = await API.post<CandidateScreeningResponse>(
      `/applications/${applicationId}/screen`,
      {},
      {
        timeout: 120000,
        headers: {
          Authorization: `Bearer ${token}`,
        },
      }
    );

    return response.data;
  } catch (error) {
    if (axios.isAxiosError(error)) {
      throw new Error(
        error.response?.data?.detail ||
          "Unable to screen this candidate."
      );
    }

    throw error;
  }
}

export interface MatchedJob {
  job_id: number;
  title: string;
  description: string;
  requirements: string | null;
  responsibilities: string | null;
  location: string | null;
  employment_type: EmploymentType;
  experience_min: number | null;
  experience_max: number | null;
  salary_min: number | null;
  salary_max: number | null;
  skills_required: string | null;
  match_score: number;
  matched_skills: string[];
  missing_skills: string[];
  experience_fit: string;
  reason: string;
}

export interface MatchedJobsResponse {
  message: string;
  total: number;
  matches: MatchedJob[];
}

// Fetch AI-recommended jobs for the logged-in candidate.
export async function getMatchedJobs(): Promise<MatchedJobsResponse> {
  try {
    const token = await getAuthToken();

    const response = await API.get<MatchedJobsResponse>(
      "/matching/jobs",
      {
        headers: {
          Authorization: `Bearer ${token}`,
        },
        timeout: 120000,
      }
    );

    return response.data;
  } catch (error) {
    if (axios.isAxiosError(error)) {
      const message =
        error.response?.data?.detail ||
        "Unable to load AI-matched jobs. Please try again.";

      throw new Error(message);
    }

    throw error;
  }
}

export default API;
