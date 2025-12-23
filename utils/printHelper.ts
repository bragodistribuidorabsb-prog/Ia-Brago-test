
import { marked } from 'marked';
import { BRAGO_LOGO_URL } from '../constants';

export const printInsight = (title: string, markdownContent: string) => {
    const printWindow = window.open('', '_blank', 'width=1000,height=900');
    if (!printWindow) {
        alert('Por favor, permita pop-ups para imprimir.');
        return;
    }

    // marked can return a Promise in some configs, but usually string in browser. Casting to string.
    const htmlContent = marked(markdownContent) as string;

    const docContent = `
        <!DOCTYPE html>
        <html lang="pt-BR">
        <head>
            <meta charset="UTF-8">
            <title>${title}</title>
            <link rel="preconnect" href="https://fonts.googleapis.com">
            <link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
            <link href="https://fonts.googleapis.com/css2?family=Inter:wght@300;400;500;600;700;800&display=swap" rel="stylesheet">
            <style>
                @media print {
                    @page { size: A4; margin: 15mm; }
                    body { -webkit-print-color-adjust: exact; print-color-adjust: exact; }
                    .no-print { display: none !important; }
                }
                
                body { 
                    font-family: 'Inter', sans-serif; 
                    color: #334155; 
                    line-height: 1.6; 
                    background: white; 
                    max-width: 210mm;
                    margin: 0 auto;
                    padding: 40px;
                }
                
                /* --- PROFESSIONAL HEADER --- */
                .header-container { 
                    display: flex; 
                    justify-content: space-between; 
                    align-items: flex-end; 
                    border-bottom: 2px solid #cbd5e1; 
                    padding-bottom: 25px; 
                    margin-bottom: 40px; 
                }
                .logo-wrapper {
                    display: flex;
                    flex-direction: column;
                    gap: 5px;
                }
                .logo { height: 45px; width: auto; object-fit: contain; }
                .company-tagline {
                    font-size: 10px;
                    color: #64748b;
                    font-weight: 500;
                    letter-spacing: 0.5px;
                    text-transform: uppercase;
                }
                .report-meta { text-align: right; }
                .report-title { 
                    font-size: 22px; 
                    font-weight: 800; 
                    text-transform: uppercase; 
                    color: #0f172a; 
                    letter-spacing: -0.5px; 
                    line-height: 1.1; 
                    margin-bottom: 4px;
                }
                .report-subtitle { 
                    font-size: 11px; 
                    font-weight: 600; 
                    text-transform: uppercase; 
                    color: #2563EB; 
                    letter-spacing: 1px; 
                }
                .report-date {
                    font-size: 11px;
                    color: #94a3b8;
                    margin-top: 4px;
                }

                /* --- TYPOGRAPHY & LAYOUT --- */
                h1 { 
                    font-size: 18px; 
                    font-weight: 700; 
                    color: #0f172a; 
                    margin-top: 35px; 
                    margin-bottom: 15px; 
                    padding-left: 12px;
                    border-left: 5px solid #2563EB; 
                    text-transform: uppercase;
                    letter-spacing: 0.02em;
                }
                
                h2 { 
                    font-size: 15px; 
                    font-weight: 700; 
                    color: #1e293b; 
                    margin-top: 25px; 
                    margin-bottom: 12px; 
                    background: #f1f5f9; 
                    padding: 8px 12px; 
                    border-radius: 6px; 
                    border-left: 4px solid #94a3b8; 
                }
                
                h3 { 
                    font-size: 14px; 
                    font-weight: 600; 
                    color: #334155; 
                    margin-top: 20px; 
                    margin-bottom: 8px; 
                }
                
                p { 
                    margin-bottom: 12px; 
                    font-size: 12px; 
                    text-align: justify; 
                    color: #475569;
                }
                
                strong { color: #0f172a; font-weight: 700; }
                
                /* --- LISTS --- */
                ul { padding-left: 0; margin-bottom: 20px; }
                li { 
                    list-style: none; 
                    position: relative; 
                    padding-left: 20px; 
                    margin-bottom: 8px; 
                    font-size: 12px; 
                    color: #475569;
                }
                li::before { 
                    content: "•"; 
                    color: #2563EB; 
                    font-weight: bold; 
                    position: absolute; 
                    left: 4px; 
                    top: -1px;
                    font-size: 16px;
                    line-height: 1; 
                }

                /* --- TABLES (PROFESSIONAL DIAGRAMMING) --- */
                table { 
                    width: 100%; 
                    border-collapse: collapse; 
                    margin: 25px 0; 
                    font-size: 11px; 
                    border-radius: 8px; 
                    overflow: hidden; 
                    box-shadow: 0 2px 4px rgba(0,0,0,0.05); 
                    border: 1px solid #e2e8f0;
                }
                
                thead { display: table-header-group; }
                tr { page-break-inside: avoid; }
                
                th { 
                    background-color: #1e293b; 
                    color: white; 
                    font-weight: 600; 
                    text-align: left; 
                    padding: 12px 15px; 
                    text-transform: uppercase; 
                    font-size: 10px; 
                    letter-spacing: 0.05em; 
                }
                
                td { 
                    padding: 12px 15px; 
                    border-bottom: 1px solid #e2e8f0; 
                    vertical-align: middle; 
                    color: #334155; 
                }
                
                tr:last-child td { border-bottom: none; }
                tr:nth-child(even) { background-color: #f8fafc; }
                tr:hover { background-color: #f0f9ff; }

                /* Images inside tables/content */
                img { max-width: 100%; height: auto; border-radius: 4px; }
                td img { display: block; margin: 0 auto; max-height: 50px; width: auto; object-fit: contain; }

                /* --- FOOTER --- */
                .footer-container { 
                    margin-top: 60px; 
                    padding-top: 20px; 
                    border-top: 2px solid #f1f5f9; 
                    display: flex; 
                    justify-content: space-between; 
                    align-items: center; 
                    color: #94a3b8; 
                    font-size: 9px; 
                    font-weight: 600; 
                    text-transform: uppercase; 
                    letter-spacing: 1px; 
                }
                
                /* Highlight Box for Key Info */
                blockquote {
                    background: #fffbeb;
                    border-left: 4px solid #f59e0b;
                    margin: 20px 0;
                    padding: 15px;
                    border-radius: 0 4px 4px 0;
                    color: #92400e;
                    font-size: 12px;
                    font-style: italic;
                }
            </style>
        </head>
        <body>
            <div class="header-container">
                <div class="logo-wrapper">
                    <img src="${BRAGO_LOGO_URL}" alt="Brago Distribuidora" class="logo" />
                    <span class="company-tagline">Excelência em Distribuição</span>
                </div>
                <div class="report-meta">
                    <div class="report-title">Relatório Técnico</div>
                    <div class="report-subtitle">Inteligência Comercial & Operacional</div>
                    <div class="report-date">Gerado em: ${new Date().toLocaleDateString('pt-BR', { day: 'numeric', month: 'long', year: 'numeric' })} às ${new Date().toLocaleTimeString('pt-BR', {hour: '2-digit', minute:'2-digit'})}</div>
                </div>
            </div>

            <div class="prose">
                ${htmlContent}
            </div>

            <div class="footer-container">
                <span>Brago Distribuidora Ltda.</span>
                <span>Documento Confidencial • Uso Interno</span>
                <span>Página 1</span>
            </div>

            <script>
                window.onload = () => { setTimeout(() => window.print(), 800); };
            </script>
        </body>
        </html>
    `;

    printWindow.document.write(docContent);
    printWindow.document.close();
};
