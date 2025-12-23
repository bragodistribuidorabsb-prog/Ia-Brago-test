
import React, { useState, useEffect } from 'react';
import { getImageUrlFromSku, getPlaceholderImage } from '../utils/imageHelper';

interface ProductImageProps extends React.ImgHTMLAttributes<HTMLImageElement> {
    sku: string;
}

export const ProductImage: React.FC<ProductImageProps> = ({ sku, alt, ...props }) => {
    const extensions = ['.jpg', '.jpeg', '.png', '.svg'];
    const [currentExtIndex, setCurrentExtIndex] = useState(0);
    const [imgSrc, setImgSrc] = useState<string>('');
    const [hasError, setHasError] = useState(false);

    useEffect(() => {
        // Reset state when SKU changes
        setCurrentExtIndex(0);
        setHasError(false);
        // Start with the first extension
        setImgSrc(getImageUrlFromSku(sku, extensions[0]));
    }, [sku]);

    const handleError = (e: React.SyntheticEvent<HTMLImageElement, Event>) => {
        const nextIndex = currentExtIndex + 1;
        if (nextIndex < extensions.length) {
            setCurrentExtIndex(nextIndex);
            setImgSrc(getImageUrlFromSku(sku, extensions[nextIndex]));
        } else {
            if (!hasError) {
                setHasError(true);
                setImgSrc(getPlaceholderImage(sku));
            }
            if (props.onError) {
                props.onError(e);
            }
        }
    };

    return (
        <img
            {...props}
            src={imgSrc}
            alt={alt || `Produto SKU ${sku}`}
            onError={handleError}
        />
    );
};
