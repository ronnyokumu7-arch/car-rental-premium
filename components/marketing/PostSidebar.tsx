import Link from 'next/link';
import { ArrowRight, Clock, MessageCircle } from 'lucide-react';
import { CONTACT } from '../../lib/contact';
import { SITE_URL } from '../../lib/metadata';
import { formatDateLong, type Post } from '../../lib/posts';

/* ─────────────────────────────────────────────────────────────
   POST SIDEBARS
   Wide screens (xl+): three columns — PostDetailsRail (left) |
   article | PostSidebar (right). Laptops (lg): article | PostSidebar,
   with the story details moved into the right column. Both stay in
   view while reading. Phones keep the single reading column.
   ───────────────────────────────────────────────────────────── */

interface PostSidebarProps {
  post: Post;
  related: Post[];
}

export function PostSidebar({ post, related }: PostSidebarProps) {
  const whatsappUrl = `https://wa.me/${CONTACT.whatsapp}?text=${encodeURIComponent(
    CONTACT.whatsappMessage
  )}`;

  return (
    <aside className="hidden lg:block self-stretch">
      <div className="sticky top-28 space-y-6">
        {/* Story details live in the left rail from xl up */}
        <div className="xl:hidden">
          <StoryDetails post={post} />
        </div>

        {/* ── Booking card ── */}
        <div className="relative overflow-hidden rounded-2xl bg-obsidian-950 p-6 text-white">
          <div
            aria-hidden="true"
            className="absolute inset-0 pointer-events-none"
            style={{
              background:
                'radial-gradient(ellipse 380px 260px at 85% 0%, rgb(var(--accent-500) / 0.28) 0%, transparent 65%)',
            }}
          />
          <div className="relative">
            <p className="text-[10px] font-semibold uppercase tracking-[0.22em] text-copper-400 mb-3">
              Ready to drive?
            </p>
            <p className="font-display text-2xl leading-[1.15] tracking-[-0.015em] mb-2">
              Book your car in minutes.
            </p>
            <p className="text-sm text-white/60 font-light leading-relaxed mb-6">
              Self-drive or chauffeur-driven, delivered anywhere in Nairobi.
            </p>
            <Link
              href="/quote"
              className="group flex items-center justify-center gap-2 w-full px-6 py-3.5 text-xs font-semibold uppercase tracking-[0.16em] text-on-accent rounded-lg transition-all duration-300 ease-lux hover:-translate-y-0.5"
              style={{
                backgroundImage: 'linear-gradient(135deg, rgb(var(--cta-from)) 0%, rgb(var(--cta-mid)) 45%, rgb(var(--cta-to)) 100%)',
                boxShadow: '0 1px 2px rgb(var(--accent-600) / 0.20), 0 8px 28px rgb(var(--accent-500) / 0.32)',
              }}
            >
              Get a quote
              <ArrowRight
                size={14}
                strokeWidth={2.5}
                className="transition-transform duration-300 ease-lux group-hover:translate-x-1"
              />
            </Link>
            <a
              href={whatsappUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="mt-3 flex items-center justify-center gap-2 w-full px-6 py-3.5 text-xs font-semibold uppercase tracking-[0.16em] text-white border border-white/15 rounded-lg hover:border-white/35 transition-colors duration-300"
            >
              <MessageCircle size={14} strokeWidth={2.25} aria-hidden="true" />
              Chat on WhatsApp
            </a>
          </div>
        </div>

        {/* ── More updates ── */}
        {related.length > 0 && (
          <div className="bg-surface border border-border rounded-2xl p-6">
            <p className="text-[10px] font-semibold uppercase tracking-[0.22em] text-ink-subtle mb-4">
              More from the road
            </p>
            <ul className="divide-y divide-border">
              {related.map((p) => (
                <li key={p.id}>
                  <Link href={`/updates/${p.slug}`} className="group block py-3.5">
                    <span className="block text-[10px] font-semibold uppercase tracking-[0.18em] text-copper-600 mb-1">
                      {p.category}
                    </span>
                    <span className="block font-display text-base text-ink leading-snug tracking-[-0.005em] group-hover:text-copper-600 transition-colors duration-300">
                      {p.title}
                    </span>
                  </Link>
                </li>
              ))}
            </ul>
          </div>
        )}
      </div>
    </aside>
  );
}

function StoryDetails({ post }: { post: Post }) {
  return (
    <div className="bg-surface border border-border rounded-2xl p-6">
      <p className="text-[10px] font-semibold uppercase tracking-[0.22em] text-ink-subtle mb-5">
        About this story
      </p>
      <dl className="space-y-4 text-sm">
        <div className="flex items-center justify-between gap-4">
          <dt className="text-ink-muted font-light">Category</dt>
          <dd className="text-ink font-medium">{post.category}</dd>
        </div>
        <div className="flex items-center justify-between gap-4">
          <dt className="text-ink-muted font-light">Published</dt>
          <dd className="text-ink font-medium whitespace-nowrap">{formatDateLong(post.publishedAt)}</dd>
        </div>
        <div className="flex items-center justify-between gap-4">
          <dt className="text-ink-muted font-light">Reading time</dt>
          <dd className="inline-flex items-center gap-1.5 text-ink font-medium">
            <Clock size={13} strokeWidth={2.25} aria-hidden="true" />
            {post.readTime}
          </dd>
        </div>
        <div className="flex items-center justify-between gap-4">
          <dt className="text-ink-muted font-light">Written by</dt>
          <dd className="text-ink font-medium">{post.author.name}</dd>
        </div>
      </dl>
    </div>
  );
}

/** Left rail (xl+): the story's details and a share link. */
export function PostDetailsRail({ post }: { post: Post }) {
  const shareUrl = `https://wa.me/?text=${encodeURIComponent(
    `${post.title} ${SITE_URL}/updates/${post.slug}`
  )}`;

  return (
    <aside className="hidden xl:block self-stretch">
      <div className="sticky top-28 space-y-6">
        <StoryDetails post={post} />
        <a
          href={shareUrl}
          target="_blank"
          rel="noopener noreferrer"
          className="flex items-center justify-center gap-2 w-full px-6 py-3.5 text-xs font-semibold uppercase tracking-[0.16em] text-ink border border-border-strong rounded-lg hover:border-copper-500 hover:text-copper-600 transition-colors duration-300"
        >
          <MessageCircle size={14} strokeWidth={2.25} aria-hidden="true" />
          Share on WhatsApp
        </a>
      </div>
    </aside>
  );
}
