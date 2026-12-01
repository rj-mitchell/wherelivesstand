// The frame for text pages: the title, then the text, in the family's column with running text held to its
// reading measure (kit 2.5.0: wts-wrap, and .prose-page in src/index.css).
import React from 'react';

export const Page: React.FC<{ title: string; children: React.ReactNode }> = ({ title, children }) => (
  <article className="wts-wrap pt-8 md:pt-12">
    <h1 id="page-title" tabIndex={-1} className="outline-hidden">
      {title}
    </h1>
    <div className="prose-page mt-6">{children}</div>
  </article>
);
