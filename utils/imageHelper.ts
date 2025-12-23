
export const getImageUrlFromSku = (sku: string, extension: string = '.jpg'): string => {
    // Uses the specific Google Cloud Storage bucket provided.
    // Assumes images are stored as {SKU}{extension}
    const cleanSku = sku.trim();
    return `https://storage.googleapis.com/brago-produtos-v1/produtos/${cleanSku}${extension}`;
};

// Optional: Helper for a fallback image if the cloud one fails (handled in UI component usually)
export const getPlaceholderImage = (text: string) => {
    return `https://placehold.co/400x400/e2e8f0/1e293b?text=${encodeURIComponent(text)}`;
}
