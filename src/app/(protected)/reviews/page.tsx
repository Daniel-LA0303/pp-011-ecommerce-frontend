
"use client";

import { useMemo, useState } from "react";
import { Search, Star } from "lucide-react";

interface Review {
  id: string;
  productId: string;
  product: string;
  date: string;
  rating: number;
  comment: string;
  verifiedPurchase: boolean;
  image: string;
}

type SortOption = "newest" | "highest" | "lowest";

const reviews: Review[] = [
  {
    id: "1",
    productId: "P001",
    product: "Minimalist Watch",
    date: "2025-05-18",
    rating: 5,
    verifiedPurchase: true,
    comment:
      "The brushed steel case feels remarkably balanced on the wrist. Packaging was minimal and thoughtful—exactly what I hoped for.",
    image:
      "https://lh3.googleusercontent.com/aida/ALJJyrC2YSZlYFkTS04QcuCThcb_w1xRRJWFu1qvJGZR568RkBhNsST_CrYCDdWdiFfBGw32OUHiYhhUOA8fUpN6C1CjqtGeO8CQ-2V4o-Rz_q7f1LQFCuXTXcC5HjHJzmEkd4dz3yHzPSn28u1UHqwJu9knkNJRLxmfNgKp_MYQlmYxTgRd7D4P1_XpTuRSwQylafQ7AMaC5JH4ALYTj8glWiXQ8HjY-bRgUIlh4hGkHrEQLUCIdss",
  },
  {
    id: "2",
    productId: "P002",
    product: "Desk Lamp",
    date: "2025-05-16",
    rating: 5,
    verifiedPurchase: true,
    comment:
      "Clean light diffusion for late-night reading. The matte anodized base has zero wobble on my oak desk.",
    image:
      "https://lh3.googleusercontent.com/aida/ALJJyrB_4svmnlD5yEvxJo4JZcFh6fB-_6VnTz-Ftvwye18beIg-wc9ADBWGBINQRz-y1ukelxeViRiYlc0Agf9kjsib3BVqo9ONVGhaeptdEi4uLwfFIzSOG8r5j20UB2_mMet8b_hYwC1qHVCvAWBaN9EHjo697G1Oaa9NgXISdv-u3mXSlzD63NShBpQjyeZNjn7RFsBFGrjMcKQJySElF63dQhzHmNT3L_0YS5NEM35u85P7tQ",
  },
  {
    id: "3",
    productId: "P003",
    product: "Wireless Speaker",
    date: "2025-05-14",
    rating: 4,
    verifiedPurchase: true,
    comment:
      "Acoustic clarity is crisp and restrained. Would love a slightly longer braided power cord in future revisions.",
    image:
      "https://lh3.googleusercontent.com/aida/ALJJyrC2KWh6Zx0sIHssThRtiti6lxUWvq8yjSvUpcOji85zvCGu3LRukH7tn7G631OMZOyJtIRfDoTgtlubpCCUHiHFjZAhZYZ9r8-iQtsKsOQ1nm4qIb8yNW3-gqsdHgOxr3intXZnWfNbTEIMGiXTuK-H-oFLNljlGhTYuRd79BgT53IpiSP-Pn3mpnGq9JxUCb1JxFQLxI-PMYmq9ycsenEEZAVCmJjr2ptkPY3wYMfNQpBhJQ",
  },
  {
    id: "4",
    productId: "P004",
    product: "Ceramic Vase",
    date: "2025-05-11",
    rating: 5,
    verifiedPurchase: true,
    comment:
      "Matte stoneware glaze catches morning light beautifully. Arrived double-boxed with zero plastic foam.",
    image:
      "https://lh3.googleusercontent.com/aida/ALJJyrCoNn2GE3zmf_U1EDJIQa6FNemkC9VSTRIvZbjZnOtW2M0jMg1yfrRND3-xX_H-6Q8z3aqEENtqyO-AUpy-dgN9f9fSPAe0T5qg_qkeaSaRBBbmSscyEQWfyQXUVmroFlzfgV_-gNPQgX1JHU8PMCA0U33EOS-3Jf4y68c6iE1wpenktx2xz7DNOlp9AHPBVeLXk-ZPGfO6et7J1FV7-wPjPecyugEPuPojUbOD7tHB-0G_NA",
  },
  {
    id: "5",
    productId: "P005",
    product: "Pour-Over Kettle",
    date: "2025-05-09",
    rating: 5,
    verifiedPurchase: true,
    comment:
      "Slow, controlled pour rate with a comfortable handle balance. Looks understated on the counter.",
    image:
      "https://lh3.googleusercontent.com/aida/ALJJyrASufMA9MqwVfjDVfEp5HRnSyMzc8ZFNReCH3vHLxL4nZWKd2oXaPZbNtLpnorRRiDSjZ8vFFMwA-Z51_IfmzVNCWK8LTilNqHkY7lBggLNFj5Mqr07iBmabwrl-xhrlTVOK9BxhF2-86335pLMPxjmeCh8zuYiCOv8hS6czsk7VFmcV_rjB2QpfyfEUuoMNYxOLpNCzt9sW3DxMREXbzWsorWNILnwyDX-H-ZHsj_vWh7rHMGK",
  },
];

const products = [
  "Minimalist Watch",
  "Desk Lamp",
  "Wireless Speaker",
  "Ceramic Vase",
  "Pour-Over Kettle",
];

const formatDate = (date: string) =>
  new Date(`${date}T12:00:00`).toLocaleDateString("en-US", {
    month: "short",
    day: "numeric",
    year: "numeric",
  });

export default function ReviewsPage() {
  const [search, setSearch] = useState("");
  const [productFilter, setProductFilter] = useState("all");
  const [ratingFilter, setRatingFilter] = useState("all");
  const [sortBy, setSortBy] = useState<SortOption>("newest");

  const filteredReviews = useMemo(() => {
    return reviews
      .filter((review) => {
        const value = search.toLowerCase();

        const matchesSearch =
          review.product.toLowerCase().includes(value) ||
          review.comment.toLowerCase().includes(value);

        const matchesProduct =
          productFilter === "all" || review.productId === productFilter;

        const matchesRating =
          ratingFilter === "all" ||
          review.rating === Number(ratingFilter);

        return matchesSearch && matchesProduct && matchesRating;
      })
      .sort((a, b) => {
        if (sortBy === "highest") return b.rating - a.rating;
        if (sortBy === "lowest") return a.rating - b.rating;

        return b.date.localeCompare(a.date);
      });
  }, [search, productFilter, ratingFilter, sortBy]);

  return (
    <main className="min-w-0 flex-1 bg-sub p-6 lg:p-8">
      <div className="mx-auto flex max-w-[1200px] flex-col gap-6">

        {/* Header */}
        <div>
          <h1 className="text-headline-lg-mobile text-ter md:text-headline-lg">
            My Reviews
          </h1>
          <p className="mt-1 text-body-md text-muted">
            Reviews you have written about your purchases
          </p>
        </div>

        {/* Filters */}
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="relative min-w-[220px] max-w-sm flex-1">
            <label htmlFor="reviews-search" className="sr-only">
              Search reviews
            </label>

            <Search
              size={18}
              className="absolute left-3.5 top-1/2 -translate-y-1/2 text-muted"
              aria-hidden="true"
            />

            <input
              id="reviews-search"
              type="search"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search review or product..."
              className="w-full rounded-lg border border-border bg-primary py-2 pl-10 pr-4 text-body-md text-ter placeholder:text-muted focus:border-ter focus:outline-none"
            />
          </div>

          <div className="flex flex-wrap items-center gap-3">
            <select
              aria-label="Filter by product"
              value={productFilter}
              onChange={(e) => setProductFilter(e.target.value)}
              className="rounded-lg border border-border bg-primary px-3.5 py-2 text-body-md text-ter focus:border-ter focus:outline-none"
            >
              <option value="all">All products</option>
              {products.map((product) => {
                const review = reviews.find((r) => r.product === product);

                return (
                  <option key={product} value={review?.productId}>
                    {product}
                  </option>
                );
              })}
            </select>

            <select
              aria-label="Filter by rating"
              value={ratingFilter}
              onChange={(e) => setRatingFilter(e.target.value)}
              className="rounded-lg border border-border bg-primary px-3.5 py-2 text-body-md text-ter focus:border-ter focus:outline-none"
            >
              <option value="all">All ratings</option>
              <option value="5">5 stars</option>
              <option value="4">4 stars</option>
              <option value="3">3 stars</option>
              <option value="2">2 stars</option>
              <option value="1">1 star</option>
            </select>

            <select
              aria-label="Sort reviews"
              value={sortBy}
              onChange={(e) => setSortBy(e.target.value as SortOption)}
              className="rounded-lg border border-border bg-primary px-3.5 py-2 text-body-md text-ter focus:border-ter focus:outline-none"
            >
              <option value="newest">Newest first</option>
              <option value="highest">Highest rated</option>
              <option value="lowest">Lowest rated</option>
            </select>
          </div>
        </div>

        {/* Review cards */}
        <div className="flex flex-col gap-4">
          {filteredReviews.map((review) => (
            <article
              key={review.id}
              className="flex flex-col gap-4 rounded-lg border border-border bg-primary p-6"
            >
              {/* Review header */}
              <div className="flex flex-wrap items-start justify-between gap-4">
                <div className="flex items-center gap-3">
                  <div className="flex h-10 w-10 items-center justify-center rounded-full border border-border bg-sub text-label-lg font-medium text-ter">
                    Y
                  </div>

                  <div>
                    <div className="flex flex-wrap items-center gap-2">
                      <span className="text-body-md font-medium text-ter">
                        You
                      </span>

                      {review.verifiedPurchase && (
                        <span className="inline-flex items-center rounded-full bg-badge-popular px-2 py-0.5 text-label-sm text-on-badge-popular">
                          Verified purchase
                        </span>
                      )}
                    </div>

                    <p className="text-label-sm text-muted">
                      {formatDate(review.date)}
                    </p>
                  </div>
                </div>

                <div className="inline-flex items-center gap-2 rounded-full border border-border bg-sub py-1 pl-1.5 pr-3">
                  <img
                    src={review.image}
                    alt={review.product}
                    className="h-6 w-6 rounded-full object-cover"
                  />
                  <span className="text-label-sm font-medium text-ter">
                    {review.product}
                  </span>
                </div>
              </div>

              {/* Rating */}
              <div
                className="flex items-center gap-0.5 text-ter"
                aria-label={`${review.rating} out of 5 stars`}
              >
                {Array.from({ length: 5 }).map((_, index) => (
                  <Star
                    key={index}
                    size={16}
                    fill={index < review.rating ? "currentColor" : "none"}
                    className={
                      index < review.rating ? "text-ter" : "text-muted"
                    }
                  />
                ))}
              </div>

              {/* Review content */}
              <p className="text-body-md leading-relaxed text-ter">
                {review.comment}
              </p>
            </article>
          ))}

          {filteredReviews.length === 0 && (
            <div className="rounded-lg border border-border bg-primary px-6 py-12 text-center">
              <Star size={24} className="mx-auto mb-3 text-muted" />
              <p className="text-body-md font-medium text-ter">
                No reviews found
              </p>
              <p className="mt-1 text-sm text-muted">
                Try changing your search or filters.
              </p>
            </div>
          )}
        </div>

        <p className="text-label-sm text-muted">
          Showing {filteredReviews.length} of {reviews.length} reviews
        </p>
      </div>
    </main>
  );
}
