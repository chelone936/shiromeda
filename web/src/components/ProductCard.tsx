import { CheckCircle, MessageCircle, Shirt, Star } from 'lucide-react';
import { Link } from 'react-router-dom';
import type { Product } from '../types';

interface ProductCardProps {
  product: Product;
}

export function ProductCard({ product }: ProductCardProps) {
  return (
    <Link to={`/product/${product.id}`} className="product-card">
      {product.primary_image ? (
        <img src={product.primary_image} alt={product.title} loading="lazy" />
      ) : (
        <div className="product-placeholder">
          <Shirt size={48} />
        </div>
      )}
      <div className="product-card-body">
        <h3>{product.title}</h3>
        <p className="product-price">{product.price} ETB</p>
        <div className="badges">
          {product.seller_verified && (
            <span className="badge badge-success">
              <CheckCircle size={12} /> Verified
            </span>
          )}
          {product.negotiable && (
            <span className="badge badge-accent">
              <MessageCircle size={12} /> Negotiable
            </span>
          )}
        </div>
        <div className="product-seller">
          <Star size={12} color="#D4A843" />
          {product.seller_name}
          {product.seller_rating ? ` · ${product.seller_rating}` : ''}
        </div>
      </div>
    </Link>
  );
}
