export interface Profile {
  id: string
  username: string
  full_name: string | null
  avatar_url: string | null
  bio: string | null
  created_at: string
}

export interface Category {
  id: number
  name: string
  description: string | null
  created_at: string
}

export interface Tag {
  id: number
  name: string
  slug: string
  description: string | null
  created_at: string
}

export interface Post {
  id: string
  author_id: string | null
  category_id: number | null
  title: string
  slug: string
  cover_image: string | null
  excerpt: string | null
  content: string | null
  published_at: string | null
  status: 'draft' | 'published' | 'private'
  created_at: string
  updated_at: string
  profiles?: Profile
  categories?: Category
  tags?: Tag[]
  view_count?: number
}

export interface Comment {
  id: number
  post_id: string
  user_id: string | null
  parent_id: number | null
  author_name: string
  author_email: string | null
  content: string
  created_at: string
  replies?: Comment[]
}
