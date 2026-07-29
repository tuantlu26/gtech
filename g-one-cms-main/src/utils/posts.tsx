// Đã loại bỏ SSR: chỉ dùng fetch client-side

export type PostType = {
  id: string;
  title: string;
  body: string;
};

export async function fetchPost(id: string): Promise<PostType> {
  const res = await fetch(`https://jsonplaceholder.typicode.com/posts/${id}`);
  if (!res.ok) throw new Error('Failed to fetch post');
  return res.json();
}

export async function fetchPosts(): Promise<PostType[]> {
  const res = await fetch('https://jsonplaceholder.typicode.com/posts');
  if (!res.ok) throw new Error('Failed to fetch posts');
  const posts = await res.json();
  return posts.slice(0, 10);
}
