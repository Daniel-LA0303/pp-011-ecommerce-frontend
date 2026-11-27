import { DataProduct } from "@/app/page";
import { useState } from "react";
import { Star, } from "lucide-react";
import { formatDate, formatPrice } from "../utils";



// Could be a component (shared/ui/PriceTag): regular or discounted price
function PriceTag({ p }: { p: Product }) {
    if (!p.isPromo) {
        return <span className="text-label-lg tabular-nums">{formatPrice(p.price)}</span>;
    }
    return (
        <span className="flex items-baseline gap-2 tabular-nums">
            <span className="text-label-lg">{formatPrice(p.discountedPrice)}</span>
            <span className="text-label-sm text-muted line-through">{formatPrice(p.price)}</span>
        </span>
    );
}

interface ProductCardProps {
    p: Product;
    badge: any
}

const ProductCard = ({p, badge} : ProductCardProps) => {

    const [cartCount, setCartCount] = useState(0);
    const [quantities, setQuantities] = useState<Record<string, number>>({});


    // --- Functions ---
    // Adds the quantity chosen on the card to the cart (defaults to 1)
    const addToCart = (id: string) => {
        setCartCount((prev) => prev + (quantities[id] ?? 1));
    };

    // Stores the input quantity, clamped between 1 and the available stock
    const changeQty = (p: Product, value: string) => {
        const qty = Math.min(Math.max(1, Number(value) || 1), Math.max(1, p.quantity));
        setQuantities((prev) => ({ ...prev, [p.productId]: qty }));
    };

    return (
        <article key={p.productId} className="flex flex-col overflow-hidden rounded-2xl border border-border bg-primary transition-colors duration-200 hover:border-selected">
            <div className="aspect-square overflow-hidden bg-sub">
                {/* image can be null from the backend */}
                {p.image && <img src={p.image} alt={p.name} className="h-full w-full object-cover" />}
            </div>

            <div className="flex flex-1 flex-col gap-3 p-5">
                {/* Derived badge + price */}
                <div className="flex items-center justify-between gap-2">
                    {badge && (
                        <span className={`rounded-full px-2.5 py-0.5 text-label-sm ${badge.style}`}>
                            {badge.label}
                        </span>
                    )}
                    <span className="ml-auto">
                        <PriceTag p={p} />
                    </span>
                </div>

                <div className="flex flex-col gap-1.5">
                    {/* First category + rating */}
                    <div className="flex items-center justify-between text-label-sm text-muted">
                        <span>{p.categories[0]}</span>
                        {p.totalReviews > 0 && (
                            <span className="flex items-center gap-1 tabular-nums">
                                <Star size={12} className="fill-current" />
                                {p.averageRating.toFixed(1)} ({p.totalReviews})
                            </span>
                        )}
                    </div>
                    <h3 className="text-title-md">{p.name}</h3>
                    <p className="line-clamp-1 text-body-md text-muted">{p.description}</p>
                    {/* Promo end date */}
                    {p.isPromo && p.promoEndsAt && (
                        <p className="text-label-sm text-muted">Ends {formatDate(p.promoEndsAt)}</p>
                    )}
                </div>

                <div className="mt-auto flex items-center gap-2 pt-2">
                    <input
                        type="number"
                        min={1}
                        max={p.quantity}
                        value={quantities[p.productId] ?? 1}
                        onChange={(e) => changeQty(p, e.target.value)}
                        disabled={!p.inventoryStatus}
                        aria-label={`Quantity for ${p.name}`}
                        className="w-16 rounded-full border border-border bg-primary py-2 text-center text-body-md focus:border-ter focus:outline-none disabled:bg-disabled disabled:text-muted"
                    />
                    <button
                        onClick={() => addToCart(p.productId)}
                        disabled={!p.inventoryStatus}
                        className="flex-1 rounded-full bg-ter px-4 py-2 text-label-lg text-primary transition-colors duration-200 hover:bg-ter/90 disabled:bg-disabled disabled:text-muted"
                    >
                        {p.inventoryStatus ? "Add to cart" : "Sold out"}
                    </button>
                </div>
            </div>
        </article>
    )
}

export default ProductCard