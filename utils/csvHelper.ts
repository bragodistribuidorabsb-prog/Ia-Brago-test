
import { Product, Segment } from '../types';

export const parseProductsCsv = (text: string): Product[] => {
    const lines = text.split('\n');
    const newProducts: Product[] = [];

    // Determine start index (Header vs No Header)
    let startIndex = 0;
    const firstLineLower = lines[0]?.toLowerCase() || '';
    if (firstLineLower.includes('sku') || firstLineLower.includes('codprod')) {
        startIndex = 1;
    }

    for (let i = startIndex; i < lines.length; i++) {
        const line = lines[i].trim();
        if (!line) continue;

        // Handle semicolon separated values
        const parts = line.split(';');

        if (parts.length >= 3) {
             // Mapping based on "2025 PLANILHA PRODUTOS TREINAMENTO IA.csv":
             // 0: sku (CODPROD)
             // 1: name (DESCRICAO)
             // 2: segment (DEPARTAMENTO)
             // 4: description (Descrição Técnica & Comercial)
             // 5: usage (Modo de Uso / Info Quimica)
            const sku = parts[0].trim();
            const name = parts[1].trim();
            const department = parts[2].trim();
            // Safety check for optional columns
            const description = parts.length > 4 ? parts[4].trim() : '';
            const usage = parts.length > 5 ? parts[5].trim() : '';

            // Map department to Segment enum logic
            let segment: Segment = Segment.Limpeza; // Default fallback
            const deptUpper = department.toUpperCase();

            if (deptUpper.includes('PANIFICAÇÃO') || deptUpper.includes('PANIFICACAO')) {
                segment = Segment.Panificacao;
            } else if (deptUpper.includes('EMBALAGENS') || deptUpper.includes('EMBALAGEM')) {
                segment = Segment.Embalagens;
            } else if (deptUpper.includes('LIMPEZA') || deptUpper.includes('QUÍMICOS')) {
                segment = Segment.Limpeza;
            } else if (deptUpper.includes('HOTELARIA') || deptUpper.includes('HOSPITALIDADE')) {
                segment = Segment.Hotelaria;
            }

            if (sku && name) {
                newProducts.push({
                    sku: sku,
                    name: name,
                    segment: segment,
                    price: 0,
                    description: description,
                    usage: usage
                });
            }
        }
    }
    return newProducts;
};
