export type RoleType = 'inventor' | 'investor' | 'startup';

export interface Profile {
  id: string;
  email: string;
  full_name: string;
  username: string;
  role_type: RoleType;
  bio: string;
  avatar_url?: string;
  resume_url?: string;
  college?: string;
  industries: string[];
  professions: string[];
  needs_help_with: string[];
  seeking_role_types: RoleType[];
  created_at: string;
}

export interface Post {
  id: string;
  user_id: string;
  content: string;
  media_url?: string;
  media_type: 'image' | 'video';
  created_at: string;
  profiles?: Profile;
  likes_count: number;
  comments_count: number;
}

export interface Match {
  id: string;
  user_id_1: string;
  user_id_2: string;
  created_at: string;
  profiles?: Profile;
}

export interface Report {
  id: string;
  reporter_id: string;
  target_id: string;
  target_type: 'post' | 'profile' | 'comment';
  category: string;
  description?: string;
  created_at: string;
}
