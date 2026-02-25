export function EmptyState({ title, description }: { title: string; description: string }) {
  return (
    <div className="text-center py-12 px-4">
      <div className="w-16 h-16 rounded-full border border-neon-cyan/20 flex items-center justify-center mx-auto mb-4 bg-neon-cyan/5">
        <svg className="w-8 h-8 text-neon-cyan/40" fill="none" viewBox="0 0 24 24" stroke="currentColor">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M9 7h6m0 10v-3m-3 3h.01M9 17h.01M9 14h.01M12 14h.01M15 11h.01M12 11h.01M9 11h.01M7 21h10a2 2 0 002-2V5a2 2 0 00-2-2H7a2 2 0 00-2 2v14a2 2 0 002 2z" />
        </svg>
      </div>
      <h3 className="text-sm font-medium text-gray-300">{title}</h3>
      <p className="text-sm text-gray-500 mt-1 font-mono text-xs">{description}</p>
    </div>
  );
}
