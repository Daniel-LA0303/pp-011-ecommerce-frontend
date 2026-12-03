
"use client";

import { useEffect, useRef, useState } from "react";
import { Star } from "lucide-react";
import {
  AnimatePresence,
  MotionConfig,
  motion,
} from "motion/react";

import { useAuth } from "@/features/contexts/auth/hook/useAuth";
import { useApi } from "@/shared/hooks/useRequest";
import { ApiError } from "@/shared/helpers/apierror";
import Spinner from "@/shared/components/Spinner";

interface Review {
  reviewId: string;
  userId: string;
  productId: string;
  rating: number;
  title: string;
  comment: string;
  createdAt: string;
  updatedAt: string;
}

interface ReviewsData {
  content: Review[];
  last: boolean;
  totalElements: number;
}

const PAGE_SIZE = 10;

const SORT_OPTIONS = [
  { value: "createdAt,desc", label: "Newest" },
  { value: "createdAt,asc", label: "Oldest" },
  { value: "title,asc", label: "A → Z" },
  { value: "title,desc", label: "Z → A" },
];

const formatDate = (date: string) =>
  new Date(date).toLocaleDateString("en-US", {
    month: "short",
    day: "numeric",
    year: "numeric",
  });

export default function ReviewsPage() {
  const { session } = useAuth();

  if (!session?.id) return <Spinner />;

  return <ReviewsList key={session.id} userId={session.id} />;
}

function ReviewsList({ userId }: { userId: string }) {
  const api = useApi({ getToken: () => localStorage.getItem("token") });

  const [sort, setSort] = useState(SORT_OPTIONS[0].value);
  const [page, setPage] = useState(0);
  const [attempt, setAttempt] = useState(0);

  const [reviews, setReviews] = useState<Review[]>([]);
  const [total, setTotal] = useState(0);
  const [last, setLast] = useState(false);

  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const sentinelRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    let cancelled = false;

    const fetchReviews = async () => {
      try {
        const data = await api.get<ReviewsData>("/engagement/reviews/me", {
          auth: true,
          params: {
            userId,
            page,
            size: PAGE_SIZE,
            sort,
          },
        });

        if (cancelled) return;

        setReviews((prev) =>
          page === 0 ? data.content : [...prev, ...data.content]
        );

        setTotal(data.totalElements);
        setLast(data.last);
      } catch (e) {
        if (cancelled) return;

        setError(
          e instanceof ApiError
            ? e.message
            : "Could not load reviews"
        );
      } finally {
        if (!cancelled) setLoading(false);
      }
    };

    fetchReviews();

    return () => {
      cancelled = true;
    };

    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [userId, page, sort, attempt]);

  /* ---------- Infinite scroll ---------- */

  useEffect(() => {
    const node = sentinelRef.current;

    if (!node || loading || last || error) return;

    const observer = new IntersectionObserver(
      ([entry]) => {
        if (!entry.isIntersecting) return;

        observer.disconnect();
        setLoading(true);
        setPage((p) => p + 1);
      },
      { rootMargin: "300px" }
    );

    observer.observe(node);

    return () => observer.disconnect();
  }, [loading, last, error]);

  /* ---------- Sort ---------- */

  const handleSort = (value: string) => {
    if (value === sort) return;

    setSort(value);
    setPage(0);
    setReviews([]);
    setTotal(0);
    setLast(false);
    setError(null);
    setLoading(true);
  };

  /* ---------- Retry ---------- */

  const handleRetry = () => {
    setError(null);
    setLoading(true);
    setAttempt((a) => a + 1);
  };

  const isEmpty =
    !loading && !error && last && reviews.length === 0;

  return (
    <MotionConfig reducedMotion="user">
      <div className="flex w-full min-w-0 flex-col gap-6">

        {/* Filter */}
        <div className="flex w-full flex-col gap-3 rounded-2xl border border-border bg-sub p-3 sm:flex-row sm:items-center sm:justify-between">
          <p className="px-2 text-label-lg tabular-nums text-ter">
            {total} {total === 1 ? "review" : "reviews"}
          </p>

          <div
            role="group"
            aria-label="Sort reviews"
            className="grid grid-cols-4 gap-1 rounded-full border border-border bg-primary p-1"
          >
            {SORT_OPTIONS.map((option) => {
              const active = option.value === sort;

              return (
                <button
                  key={option.value}
                  type="button"
                  aria-pressed={active}
                  onClick={() => handleSort(option.value)}
                  className={`relative whitespace-nowrap rounded-full px-3 py-1.5 text-label-lg transition-colors sm:px-4 ${
                    active
                      ? "text-primary"
                      : "text-ter hover:bg-hover"
                  }`}
                >
                  {active && (
                    <motion.span
                      layoutId="reviews-sort-pill"
                      transition={{
                        type: "spring",
                        stiffness: 400,
                        damping: 32,
                      }}
                      className="absolute inset-0 rounded-full bg-ter"
                    />
                  )}

                  <span className="relative">
                    {option.label}
                  </span>
                </button>
              );
            })}
          </div>
        </div>

        {/* Reviews */}
        <div className="flex flex-col gap-4">
          <AnimatePresence mode="popLayout">
            {reviews.map((review, index) => (
              <motion.article
                key={review.reviewId}
                layout
                initial={{ opacity: 0, y: 20 }}
                animate={{
                  opacity: 1,
                  y: 0,
                  transition: {
                    delay: (index % PAGE_SIZE) * 0.04,
                  },
                }}
                exit={{ opacity: 0, scale: 0.98 }}
                className="flex flex-col gap-3 rounded-2xl border border-border bg-primary p-6"
              >
                {/* Rating + Date */}
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div
                    role="img"
                    aria-label={`${review.rating} out of 5 stars`}
                    className="flex items-center gap-0.5"
                  >
                    {Array.from({ length: 5 }).map((_, i) => (
                      <Star
                        key={i}
                        size={16}
                        fill={
                          i < review.rating
                            ? "currentColor"
                            : "none"
                        }
                        className={
                          i < review.rating
                            ? "text-ter"
                            : "text-muted"
                        }
                      />
                    ))}
                  </div>

                  <p className="text-label-sm tabular-nums text-muted">
                    {formatDate(review.createdAt)}
                  </p>
                </div>

                {/* Review content */}
                <div className="flex flex-col gap-2">
                  <h2 className="text-title-md text-ter">
                    {review.title}
                  </h2>

                  <p className="text-body-md leading-relaxed text-muted">
                    {review.comment}
                  </p>
                </div>
              </motion.article>
            ))}
          </AnimatePresence>
        </div>

        {/* Loading */}
        {loading && (
          <div className="flex justify-center py-8">
            <Spinner />
          </div>
        )}

        {/* Error */}
        {error && (
          <div
            role="alert"
            className="text-center text-body-md text-ter"
          >
            {error}{" "}
            <button
              type="button"
              onClick={handleRetry}
              className="underline"
            >
              Retry
            </button>
          </div>
        )}

        {/* Empty */}
        {isEmpty && (
          <div className="flex flex-col items-center gap-3 py-16 text-center">
            <div className="flex h-16 w-16 items-center justify-center rounded-full bg-sub text-ter">
              <Star size={28} />
            </div>

            <div className="flex flex-col gap-2">
              <h2 className="text-headline-md text-ter">
                No reviews yet
              </h2>

              <p className="text-body-md text-muted">
                Reviews you write about your purchases will appear here.
              </p>
            </div>
          </div>
        )}

        {/* Infinite scroll sentinel */}
        <div ref={sentinelRef} className="h-px" />

      </div>
    </MotionConfig>
  );
}
