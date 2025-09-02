'use client';

export default function ClientLayout({ children }) {
  return (
    <>
      {/* Global API Status Toast */}
      <div id="globalApiStatus" className="fixed top-20 right-4 z-[9999] px-4 py-3 rounded-lg shadow-lg text-white hidden">
        <div className="flex items-center gap-2">
          <span id="globalApiStatusText"></span>
          <button 
            id="globalApiStatusClose" 
            className="ml-2 text-white hover:text-gray-200"
            onClick={() => document.getElementById('globalApiStatus').classList.add('hidden')}
          >
            ×
          </button>
        </div>
      </div>
      
      {children}
    </>
  );
}