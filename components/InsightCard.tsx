
import React from 'react';
import { marked } from 'marked';

// A simple utility to sanitize HTML to prevent XSS
const createMarkup = (markdownText: string) => {
    const rawMarkup = marked(markdownText, { breaks: true });
    // In a real app, use a sanitizer like DOMPurify
    return { __html: rawMarkup };
};

interface InsightCardProps {
    title: string;
    content: string | null;
    isLoading: boolean;
    icon: React.ReactElement;
}

export const InsightCard: React.FC<InsightCardProps> = ({ title, content, isLoading, icon }) => {
    return (
        <div className="bg-white dark:bg-gray-800 rounded-xl shadow-lg p-6 hover:shadow-xl transition-shadow duration-300 h-full flex flex-col">
            <div className="flex items-center mb-4 border-b border-gray-100 dark:border-gray-700 pb-3">
                <div className="p-2 bg-blue-100 dark:bg-blue-900/50 rounded-full mr-4 shadow-sm">
                    {icon}
                </div>
                <h3 className="text-lg font-bold text-gray-800 dark:text-white">{title}</h3>
            </div>
            
            <div className="flex-1 overflow-x-auto">
                <div className="prose prose-sm dark:prose-invert max-w-none text-gray-600 dark:text-gray-300 table-enhancements">
                    {isLoading && (
                         <div className="flex justify-center items-center p-12">
                            <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-blue-600"></div>
                         </div>
                    )}
                    {content && !isLoading && (
                        <div dangerouslySetInnerHTML={createMarkup(content)} />
                    )}
                     {!content && !isLoading && (
                        <div className="flex flex-col items-center justify-center h-32 text-gray-400">
                            <svg xmlns="http://www.w3.org/2000/svg" className="h-8 w-8 mb-2 opacity-50" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
                            </svg>
                            <p className="italic">Nenhum insight gerado ainda.</p>
                        </div>
                    )}
                </div>
            </div>

            <style>{`
                /* TABLE STYLING FOR REPORTS */
                .table-enhancements table {
                    width: 100%;
                    border-collapse: separate;
                    border-spacing: 0;
                    margin: 1.5rem 0;
                    font-size: 0.85rem;
                    border: 1px solid #e5e7eb;
                    border-radius: 8px;
                    overflow: hidden;
                    box-shadow: 0 4px 6px -1px rgba(0, 0, 0, 0.05);
                }
                
                .dark .table-enhancements table {
                    border-color: #374151;
                    box-shadow: none;
                }

                .table-enhancements thead {
                    background-color: #1e40af; /* Blue-800 */
                    color: white;
                }

                .table-enhancements th {
                    padding: 12px 16px;
                    font-weight: 600;
                    text-transform: uppercase;
                    font-size: 0.75rem;
                    letter-spacing: 0.05em;
                    border-bottom: 2px solid #1e3a8a;
                    white-space: nowrap;
                    text-align: left;
                }
                
                .dark .table-enhancements th {
                    background-color: #111827;
                    border-bottom-color: #374151;
                }

                .table-enhancements td {
                    padding: 12px 16px;
                    border-bottom: 1px solid #e5e7eb;
                    vertical-align: middle;
                }
                
                .dark .table-enhancements td {
                    border-bottom-color: #374151;
                }

                .table-enhancements tr:last-child td {
                    border-bottom: none;
                }

                .table-enhancements tr:nth-child(even) {
                    background-color: #f8fafc; /* Slate-50 */
                }
                
                .dark .table-enhancements tr:nth-child(even) {
                    background-color: rgba(255,255,255, 0.03);
                }

                .table-enhancements tr:hover {
                    background-color: #eff6ff; /* Blue-50 */
                }
                
                .dark .table-enhancements tr:hover {
                    background-color: rgba(59, 130, 246, 0.1);
                }

                /* TYPOGRAPHY ENHANCEMENTS */
                .table-enhancements h1, .table-enhancements h2 {
                    color: #1e3a8a;
                    font-weight: 800;
                    margin-top: 1.5em;
                }
                .dark .table-enhancements h1, .dark .table-enhancements h2 {
                    color: #93c5fd;
                }

                .table-enhancements blockquote {
                    border-left-color: #2563eb;
                    background-color: #eff6ff;
                    padding: 1rem;
                    border-radius: 0 8px 8px 0;
                    font-style: normal;
                }
                .dark .table-enhancements blockquote {
                    background-color: rgba(30, 58, 138, 0.2);
                    color: #bfdbfe;
                }
            `}</style>
        </div>
    );
};
