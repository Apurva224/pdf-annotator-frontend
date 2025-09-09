import React, {useEffect, useState, useRef} from 'react';
import { useParams } from 'react-router-dom';
import { Document, Page, pdfjs } from 'react-pdf';
import axios from 'axios';
import { API_BASE } from '../config';
pdfjs.GlobalWorkerOptions.workerSrc = `//cdnjs.cloudflare.com/ajax/libs/pdf.js/${pdfjs.version}/pdf.worker.min.js`;

export default function Viewer(){
  const { uuid } = useParams();
  const user = JSON.parse(localStorage.getItem('user')||'null');
  const [numPages, setNumPages] = useState(null);
  const [pageNumber, setPageNumber] = useState(1);
  const [fileUrl, setFileUrl] = useState('');
  const [highlights, setHighlights] = useState([]);
  const containerRef = useRef();
  const scaleRef = useRef(1);

  useEffect(()=>{ if(uuid) loadPdf(); window.addEventListener('mouseup', handleMouseUp); return ()=> window.removeEventListener('mouseup', handleMouseUp); },[uuid,pageNumber]);

  const loadPdf = async ()=>{
    try{
      const res = await axios.get(API_BASE+'/api/pdfs/'+uuid);
      setFileUrl(API_BASE + '/uploads/' + res.data.filename);
      if(user){
        const h = await axios.get(API_BASE+'/api/highlights/'+uuid+'/'+user.id);
        setHighlights(h.data || []);
      }
    }catch(err){ console.error(err); alert('Could not load'); }
  };

  function onDocumentLoadSuccess({ numPages }) { setNumPages(numPages); setPageNumber(1); }

  const onPageRenderSuccess = (page) => {
    try{ scaleRef.current = page.scale || 1; }catch(e){ scaleRef.current = 1; }
  };

  const rectToRel = (rect, pageEl) => {
    const pr = pageEl.getBoundingClientRect();
    const x = (rect.left - pr.left) / pr.width;
    const y = (rect.top - pr.top) / pr.height;
    const w = rect.width / pr.width;
    const h = rect.height / pr.height;
    return { x: Number(x.toFixed(4)), y: Number(y.toFixed(4)), width: Number(w.toFixed(4)), height: Number(h.toFixed(4)) };
  };

  const handleMouseUp = async (e) => {
    try{
      const sel = window.getSelection();
      if (!sel || sel.isCollapsed) return;
      const range = sel.getRangeAt(0);
      if (!containerRef.current) return;
      const pageEl = containerRef.current.querySelector('.react-pdf__Page') || containerRef.current.querySelector('[data-page-number]');
      if (!pageEl) return;
      const clientRects = Array.from(range.getClientRects());
      if (clientRects.length === 0) return;
      const text = sel.toString().trim();
      if (!text) return;
      const bboxes = clientRects.map(r => rectToRel(r, pageEl));
      const payload = {
        pdfUuid: uuid,
        userId: user ? user.id : null,
        pageNumber: pageNumber,
        text: text,
        bbox: bboxes
      };
      const res = await axios.post(API_BASE + '/api/highlights', payload);
      setHighlights(prev => [...prev, res.data]);
      sel.removeAllRanges();
    }catch(err){
      console.error('selection error', err);
    }
  };

  const deleteHighlight = async (id) => {
    if(!window.confirm('Delete this highlight?')) return;
    try{
      await axios.delete(API_BASE + '/api/highlights/' + id);
      setHighlights(prev => prev.filter(h => h._id !== id));
    }catch(err){ console.error(err); alert('Could not delete'); }
  };

  const renderOverlays = () => {
    const pageEl = containerRef.current ? containerRef.current.querySelector('.react-pdf__Page') || containerRef.current.querySelector('[data-page-number]') : null;
    if (!pageEl) return null;
    const pageHigh = highlights.filter(h => h.pageNumber === pageNumber);
    return pageHigh.map(h => {
      const boxes = Array.isArray(h.bbox) ? h.bbox : [h.bbox];
      return boxes.map((b, idx) => {
        const style = {
          position: 'absolute',
          left: `${b.x*100}%`,
          top: `${b.y*100}%`,
          width: `${b.width*100}%`,
          height: `${b.height*100}%`,
          backgroundColor: 'rgba(255,255,0,0.4)',
          pointerEvents: 'none',
          borderRadius: '2px'
        };
        return <div key={h._id + '-' + idx} style={style} title={h.text}></div>;
      });
    });
  };

  return (
    <div>
      <h2>Viewer - {uuid}</h2>
      {fileUrl ? (
        <div>
          <div style={{marginBottom:8}}>
            <button onClick={()=>setPageNumber(p=>Math.max(1,p-1))}>Prev</button>
            <button onClick={()=>setPageNumber(p=>Math.min(numPages,p+1))}>Next</button>
            <span style={{marginLeft:12}}>Page {pageNumber} / {numPages}</span>
          </div>

          <div ref={containerRef} style={{position:'relative', display:'inline-block'}}>
            <Document file={fileUrl} onLoadSuccess={onDocumentLoadSuccess}>
              <Page pageNumber={pageNumber} width={800} onRenderSuccess={onPageRenderSuccess} />
            </Document>

            <div style={{position:'absolute', left:0, top:0, right:0, bottom:0, pointerEvents:'none'}}>
              {renderOverlays()}
            </div>
          </div>

          <div style={{marginTop:12}}>
            <h3>Highlights (page {pageNumber})</h3>
            <ul>
              {highlights.filter(h=>h.pageNumber===pageNumber).map(h=>(
                <li key={h._id} style={{marginBottom:6}}>
                  <strong>{h.text}</strong> <small style={{color:'#666'}}>({Array.isArray(h.bbox)?h.bbox.length:h.bbox?1:0} box)</small>
                  &nbsp; <button onClick={()=>deleteHighlight(h._id)}>Delete</button>
                </li>
              ))}
            </ul>
          </div>
          <p style={{color:'#666'}}>Select text on the PDF page to create a highlight. Highlights are saved automatically.</p>
        </div>
      ) : <p>Loading...</p>}
    </div>
  );
}
