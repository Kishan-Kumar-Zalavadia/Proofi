import { createClient } from "@supabase/supabase-js";
import type { Metadata } from "next";
import PublicProfile from "@/components/PublicProfile";
import type { Credential, Profile } from "@/lib/supabase";

export const dynamic = "force-dynamic";
type PageProps = { params: Promise<{ slug: string }> };
export async function generateMetadata({params}:PageProps):Promise<Metadata>{const {slug}=await params;const projectUrl=process.env.NEXT_PUBLIC_SUPABASE_URL;const publicKey=process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;if(!projectUrl||!publicKey)return {title:"Public profile · Proofi Hub"};const client=createClient(projectUrl,publicKey,{auth:{persistSession:false,autoRefreshToken:false}});const {data}=await client.from("public_profile_cards").select("display_name,headline").eq("slug",slug).maybeSingle();return data?{title:`${data.display_name} · Proofi Hub`,description:data.headline||`Explore ${data.display_name}'s public credentials on Proofi Hub.`}:{title:"Profile not found · Proofi Hub"}}
export default async function ProfilePage({ params }: PageProps) {
  const { slug } = await params;
  const projectUrl = process.env.NEXT_PUBLIC_SUPABASE_URL;
  const publicKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;
  if (!projectUrl || !publicKey) return <PublicProfile initialProfile={null} initialItems={[]} slug={slug} />;
  const client = createClient(projectUrl, publicKey, { auth: { persistSession: false, autoRefreshToken: false } });
  const { data: profile } = await client.from("public_profile_cards").select("*").eq("slug", slug).maybeSingle();
  if (!profile) return <PublicProfile initialProfile={null} initialItems={[]} slug={slug} />;
  const [{ data: certificates }, { data: badges }] = await Promise.all([
    client.from("public_certificate_cards").select("*").eq("slug", slug).order("sort_order"),
    client.from("public_badge_cards").select("*").eq("slug", slug).order("sort_order"),
  ]);
  return <PublicProfile initialProfile={profile as Profile} initialItems={[...(certificates || []), ...(badges || [])] as Credential[]} slug={slug} />;
}
