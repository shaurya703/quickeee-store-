import type { ReactNode } from "react";
import { getCategory } from "@/data/categories";
import type { Product } from "@/data/types";
import { readableOn } from "@/lib/color";

const INK = "#121212";
const WHITE = "#fffdf8";

/** First word of the name, trimmed so it fits on the pack label. */
function packWord(name: string) {
  const word = (name.split(" ")[0] ?? name).replace(/[^\p{L}\p{N}-]/gu, "");
  return word.length > 9 ? word.slice(0, 8) : word;
}

interface LabelProps {
  x: number;
  y: number;
  w: number;
  h: number;
  product: Product;
  big?: number;
}

/** The printed label: brand line, big product word and the category tag. */
function Label({ x, y, w, h, product, big = 22 }: LabelProps) {
  const fg = readableOn(product.accent);
  const cx = x + w / 2;
  const word = packWord(product.name).toUpperCase();
  const size = Math.min(big, (w * 1.55) / Math.max(word.length, 3));
  return (
    <g>
      <rect x={x} y={y} width={w} height={h} fill={product.accent} />
      <text
        x={cx}
        y={y + h * 0.26}
        textAnchor="middle"
        fontSize={7}
        fontWeight={700}
        fill={fg}
        style={{ fontFamily: "var(--font-mono)", letterSpacing: "0.08em" }}
      >
        {product.brand.toUpperCase()}
      </text>
      <text
        x={cx}
        y={y + h * 0.26 + size * 0.95}
        textAnchor="middle"
        fontSize={size}
        fontWeight={900}
        fill={fg}
        style={{ fontStretch: "62%", letterSpacing: "-0.02em" }}
      >
        {word}
      </text>
      <rect x={x} y={y + h - 9} width={w} height={9} fill={INK} />
      <text
        x={x + 5}
        y={y + h - 2.4}
        fontSize={6}
        fontWeight={700}
        fill={WHITE}
        style={{ fontFamily: "var(--font-mono)", letterSpacing: "0.1em" }}
      >
        {getCategory(product.category).tag}
      </text>
      <text
        x={x + w - 5}
        y={y + h - 2.4}
        fontSize={6}
        textAnchor="end"
        fontWeight={700}
        fill="#d4ff2a"
        style={{ fontFamily: "var(--font-mono)" }}
      >
        {product.sizes[0]?.label.toUpperCase()}
      </text>
    </g>
  );
}

const Shine = ({ x, y, h }: { x: number; y: number; h: number }) => (
  <rect x={x} y={y} width={5} height={h} rx={2.5} fill="#fff" opacity={0.35} />
);

function Pack({ product }: { product: Product }): ReactNode {
  const s = { stroke: INK, strokeWidth: 3, strokeLinejoin: "round" as const };
  switch (product.form) {
    case "tub":
      return (
        <g>
          <rect x={38} y={22} width={84} height={20} rx={5} fill={INK} />
          <rect x={44} y={18} width={72} height={8} rx={3} fill={INK} />
          <rect x={32} y={38} width={96} height={104} rx={12} fill={WHITE} {...s} />
          <Label x={33.5} y={58} w={93} h={60} product={product} />
          <Shine x={40} y={46} h={88} />
        </g>
      );
    case "pouch":
      return (
        <g>
          <path d="M40 22 H120 L128 140 Q80 148 32 140 Z" fill={WHITE} {...s} />
          <path d="M42 34 H118" stroke={INK} strokeWidth={2} strokeDasharray="4 3" />
          <circle cx={112} cy={27} r={3} fill={INK} />
          <Label x={38} y={52} w={84} h={62} product={product} />
          <Shine x={46} y={40} h={92} />
        </g>
      );
    case "bottle":
      return (
        <g>
          <rect x={60} y={16} width={40} height={18} rx={4} fill={INK} />
          <path
            d="M62 34 H98 L100 44 Q118 46 118 62 V136 Q118 144 110 144 H50 Q42 144 42 136 V62 Q42 46 60 44 Z"
            fill={WHITE}
            {...s}
          />
          <Label x={43.5} y={66} w={73} h={56} product={product} big={20} />
          <Shine x={50} y={52} h={84} />
        </g>
      );
    case "jar":
      return (
        <g>
          <rect x={36} y={44} width={88} height={18} rx={5} fill={INK} />
          <rect x={32} y={60} width={96} height={84} rx={14} fill={WHITE} {...s} />
          <Label x={33.5} y={74} w={93} h={52} product={product} />
          <Shine x={40} y={68} h={68} />
        </g>
      );
    case "bar":
      return (
        <g transform="rotate(-12 80 80)">
          <path
            d="M14 58 L20 54 L14 50 L20 46 L14 42 H146 L140 46 L146 50 L140 54 L146 58 L140 62 L146 66 L140 70 L146 74 L140 78 L146 82 H14 L20 78 L14 74 L20 70 L14 66 L20 62 Z"
            fill={product.accent}
            transform="translate(0 18)"
            {...s}
          />
          <Label x={34} y={62} w={92} h={36} product={product} big={18} />
        </g>
      );
    case "shaker":
      return (
        <g>
          <rect x={74} y={8} width={14} height={12} rx={3} fill={INK} />
          <rect x={50} y={18} width={60} height={22} rx={6} fill={INK} />
          <path d="M50 40 H110 L104 146 H56 Z" fill={product.accent} opacity={0.85} {...s} />
          {[60, 76, 92, 108, 124].map((y) => (
            <path key={y} d={`M${60 + (y - 40) * 0.03} ${y} h14`} stroke={INK} strokeWidth={2} />
          ))}
          <text
            x={84}
            y={110}
            fontSize={16}
            fontWeight={900}
            fill={INK}
            style={{ fontStretch: "62%" }}
          >
            SL
          </text>
          <Shine x={96} y={48} h={86} />
        </g>
      );
    case "belt":
      return (
        <g>
          <path d="M18 70 Q80 40 142 70 L142 112 Q80 82 18 112 Z" fill={product.accent} {...s} />
          <path
            d="M24 80 Q80 54 136 80"
            stroke="#d4ff2a"
            strokeWidth={2}
            strokeDasharray="5 4"
            fill="none"
          />
          <path
            d="M24 102 Q80 76 136 102"
            stroke="#d4ff2a"
            strokeWidth={2}
            strokeDasharray="5 4"
            fill="none"
          />
          <rect x={62} y={58} width={36} height={40} rx={4} fill="#c9c9c9" {...s} />
          <rect x={70} y={68} width={20} height={20} rx={2} fill={INK} />
          <text
            x={80}
            y={134}
            textAnchor="middle"
            fontSize={11}
            fontWeight={800}
            fill={INK}
            style={{ fontFamily: "var(--font-mono)" }}
          >
            10 MM
          </text>
        </g>
      );
    case "box":
      return (
        <g>
          <path d="M34 52 L80 32 L126 52 L80 72 Z" fill={INK} {...s} />
          <path d="M34 52 V122 L80 144 V72 Z" fill={product.accent} {...s} />
          <path d="M126 52 V122 L80 144 V72 Z" fill={WHITE} {...s} />
          <text
            x={103}
            y={100}
            textAnchor="middle"
            fontSize={13}
            fontWeight={900}
            fill={INK}
            transform="skewY(-24) translate(0 46)"
            style={{ fontStretch: "62%" }}
          >
            {packWord(product.name).toUpperCase().slice(0, 6)}
          </text>
          <text
            x={57}
            y={104}
            textAnchor="middle"
            fontSize={7}
            fontWeight={700}
            fill={readableOn(product.accent)}
            transform="skewY(24) translate(0 -26)"
            style={{ fontFamily: "var(--font-mono)" }}
          >
            {product.brand.toUpperCase()}
          </text>
        </g>
      );
  }
}

interface ProductArtProps {
  product: Product;
  className?: string;
}

/**
 * Packs are drawn in SVG instead of photos: 40 consistent "product shots" with no
 * licensing, no layout shift and a look nobody else has.
 */
export function ProductArt({ product, className }: ProductArtProps) {
  return (
    <svg
      viewBox="0 0 160 160"
      className={className}
      role="img"
      aria-label={`${product.brand} ${product.name} pack`}
    >
      <ellipse cx={80} cy={148} rx={52} ry={6} fill={INK} opacity={0.12} />
      <Pack product={product} />
    </svg>
  );
}
