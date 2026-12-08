import { useState, useEffect, useRef } from 'react';
import { assetUrl } from '../utils/assetUrl';

const Rules = () => {
    const [numPages, setNumPages] = useState(0);
    const [currentPage, setCurrentPage] = useState(1);
    const [isFullScreen, setIsFullScreen] = useState(false);
    const [pdf, setPdf] = useState(null);
    const canvasRefs = useRef([]);

    // --- 1. LOAD PDF (Once on mount) ---
    useEffect(() => {
        const url = assetUrl('/Rule_Book.pdf');
        const pdfjsLib = window.pdfjsLib || window['pdfjs-dist/build/pdf'];
        if (!pdfjsLib) return;
        
        pdfjsLib.GlobalWorkerOptions.workerSrc = 'https://cdnjs.cloudflare.com/ajax/libs/pdf.js/3.11.174/pdf.worker.min.js';

        const loadingTask = pdfjsLib.getDocument(url);
        loadingTask.promise.then((loadedPdf) => {
            setPdf(loadedPdf);
            setNumPages(loadedPdf.numPages);
            canvasRefs.current = Array(loadedPdf.numPages).fill(null);
        });
    }, []);

    // --- 2. KEYBOARD LISTENERS ---
    useEffect(() => {
        const handleKeyDown = (e) => {
            if (e.key === 'ArrowRight') {
                setCurrentPage(prev => (prev < numPages ? prev + 1 : prev));
            }
            if (e.key === 'ArrowLeft') {
                setCurrentPage(prev => (prev > 1 ? prev - 1 : prev));
            }
        };

        window.addEventListener('keydown', handleKeyDown);
        return () => window.removeEventListener('keydown', handleKeyDown);
    }, [numPages]);

    // --- 3. RENDER PAGE ---
    useEffect(() => {
        if (!pdf) return;
        let activeTasks = [];

        const renderPage = async (pageNum) => {
            if (pageNum < 1 || pageNum > numPages) return;
            const canvas = canvasRefs.current[pageNum - 1];
            if (!canvas) return;

            try {
                const page = await pdf.getPage(pageNum);
                const scale = 1.5;
                const viewport = page.getViewport({ scale });
                
                const context = canvas.getContext('2d');
                canvas.height = viewport.height;
                canvas.width = viewport.width;

                const renderContext = {
                    canvasContext: context,
                    viewport: viewport
                };
                
                const task = page.render(renderContext);
                activeTasks.push(task);
                await task.promise;
            } catch (err) {
                // Ignore cancelled tasks
            }
        };

        // Render current and adjacent pages
        // Small delay to ensure refs are attached
        const timer = setTimeout(() => {
            renderPage(currentPage);
            if (currentPage > 1) renderPage(currentPage - 1);
            if (currentPage < numPages) renderPage(currentPage + 1);
        }, 50);

        return () => {
            clearTimeout(timer);
            activeTasks.forEach(t => t.cancel());
        };
    }, [pdf, currentPage, numPages]);

    const handleNext = (e) => {
        e.stopPropagation();
        if (currentPage < numPages) setCurrentPage(prev => prev + 1);
    };

    const handlePrev = (e) => {
        e.stopPropagation();
        if (currentPage > 1) setCurrentPage(prev => prev - 1);
    };

    const toggleFullScreen = () => {
        setIsFullScreen(!isFullScreen);
    };

    return (
        <div style={isFullScreen ? fullScreenContainer : pageContainer}>
            <div style={overlay}></div>

            {/* Header / Controls */}
            <div className="jl-rules-header" style={headerStyle}>
                <h1 style={titleStyle}>OFFICIAL RULE BOOK</h1>
                <div style={controlGroup}>
                    <button onClick={toggleFullScreen} style={actionBtn}>
                        {isFullScreen ? 'EXIT FULL SCREEN' : 'FULL SCREEN'}
                    </button>
                    <div style={pageIndicator}>
                        PAGE {currentPage} / {numPages || '--'}
                    </div>
                </div>
            </div>

            {/* Slider Area */}
            <div style={sliderWrapper}>
                {/* Left Arrow */}
                <button 
                    onClick={handlePrev} 
                    className="jl-rules-arrow"
                    style={{ ...arrowBtn, left: '12px', opacity: currentPage === 1 ? 0.3 : 1 }}
                    disabled={currentPage === 1}
                >
                    ❮
                </button>

                {/* PDF Canvas Container */}
                <div style={canvasContainer}>
                    {Array.from({ length: numPages || 0 }, (_, i) => i + 1).map((pageNum) => (
                        <div
                            key={pageNum}
                            style={{
                                ...slideStyle,
                                transform: `translateX(${(pageNum - currentPage) * 100}%)`,
                                opacity: pageNum === currentPage ? 1 : 0,
                                zIndex: pageNum === currentPage ? 2 : 1,
                            }}
                        >
                            <canvas
                                ref={el => canvasRefs.current[pageNum - 1] = el}
                                style={canvasStyle}
                            />
                        </div>
                    ))}
                </div>

                {/* Right Arrow */}
                <button 
                    onClick={handleNext} 
                    className="jl-rules-arrow"
                    style={{ ...arrowBtn, right: '12px', opacity: currentPage === numPages ? 0.3 : 1 }}
                    disabled={currentPage === numPages}
                >
                    ❯
                </button>
            </div>

            {/* Footer */}
            {!isFullScreen && (
                <div style={footerStyle}>
                    © SASTRA E-CELL 2027 • IPL AUCTION SIMULATOR
                </div>
            )}
        </div>
    );
};

// --- STYLES ---

const pageContainer = {
    position: 'relative',
    height: 'calc(100vh - 76px)',
    background: 'transparent',
    display: 'flex',
    flexDirection: 'column',
    overflow: 'hidden',
};

const fullScreenContainer = {
    ...pageContainer,
    position: 'fixed',
    top: 0,
    left: 0,
    width: '100vw',
    height: '100vh',
    zIndex: 2000, // Covers navbar
};

const overlay = {
    position: 'absolute',
    inset: 0,
    background: 'radial-gradient(circle, transparent 35%, rgba(0, 0, 0, 0.25) 100%)',
    zIndex: 0
};

const headerStyle = {
    position: 'relative',
    zIndex: 10,
    padding: '16px 32px',
    display: 'flex',
    justifyContent: 'space-between',
    alignItems: 'center',
    background: 'var(--jl-card-bg)',
    borderBottom: '2px solid var(--jl-border)',
    backdropFilter: 'blur(12px)',
};

const titleStyle = {
    fontSize: 'clamp(1.05rem, 3.5vw, 1.6rem)',
    fontWeight: '900',
    fontFamily: 'var(--jl-font-display)',
    color: 'var(--jl-accent)',
    margin: 0,
    letterSpacing: '-0.02em',
};

const controlGroup = { display: 'flex', alignItems: 'center', gap: '16px' };

const actionBtn = {
    padding: '8px 20px',
    background: 'var(--jl-highlight)',
    color: '#000',
    border: '1.5px solid var(--jl-border)',
    borderRadius: '51px',
    fontWeight: '800',
    fontSize: '0.85rem',
    cursor: 'pointer',
    transition: 'all 0.2s'
};

const pageIndicator = {
    color: '#fff',
    fontWeight: '700',
    fontSize: '0.9rem',
    minWidth: '100px',
    textAlign: 'center'
};

const sliderWrapper = {
    flex: 1,
    position: 'relative',
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
    zIndex: 5,
};

const canvasContainer = {
    position: 'relative',
    width: '90%',
    height: '90%',
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
};

const slideStyle = {
    position: 'absolute',
    top: 0,
    left: 0,
    width: '100%',
    height: '100%',
    display: 'flex',
    justifyContent: 'center',
    alignItems: 'center',
    transition: 'transform 0.6s cubic-bezier(0.16, 1, 0.3, 1), opacity 0.6s ease',
};

const canvasStyle = {
    maxWidth: '100%',
    maxHeight: '100%',
    boxShadow: '0 20px 50px rgba(0,0,0,0.8)',
    borderRadius: '8px',
    background: 'white',
};

const arrowBtn = {
    position: 'absolute',
    top: '50%',
    transform: 'translateY(-50%)',
    width: '60px',
    height: '60px',
    borderRadius: '50%',
    background: 'rgba(255,255,255,0.1)',
    border: '1px solid rgba(255,255,255,0.2)',
    color: '#fff',
    fontSize: '2rem',
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
    cursor: 'pointer',
    zIndex: 100,
    transition: 'all 0.3s',
};

const footerStyle = {
    position: 'relative',
    zIndex: 10,
    textAlign: 'center',
    padding: '12px',
    color: 'var(--jl-accent)',
    fontFamily: 'var(--jl-font-display)',
    fontWeight: 700,
    fontSize: '0.9rem',
    letterSpacing: '1px'
};

export default Rules;