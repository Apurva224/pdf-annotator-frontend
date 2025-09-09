import React, {useState, useEffect} from 'react';
import axios from 'axios';
import { API_BASE } from '../config';
import { Link } from 'react-router-dom';

export default function Dashboard(){
  const user = JSON.parse(localStorage.getItem('user')||'null');
  const [files, setFiles] = useState([]);
  const [file, setFile] = useState(null);

  useEffect(()=>{ if(user) fetchList(); },[]);

  const fetchList = async ()=> {
    if(!user) return;
    try{
      const res = await axios.get(API_BASE+'/api/pdfs/list/'+user.id);
      setFiles(res.data);
    }catch(err){ console.error(err); alert('Could not fetch list'); }
  };

  const upload = async e => {
    e.preventDefault();
    if(!file) return alert('choose file');
    const fd = new FormData();
    fd.append('file', file);
    fd.append('userId', user.id);
    try{
      const res = await axios.post(API_BASE+'/api/pdfs/upload', fd, { headers: {'Content-Type':'multipart/form-data'} });
      alert('Uploaded '+res.data.uuid);
      fetchList();
    }catch(err){ console.error(err); alert('Upload failed'); }
  };

  const renamePdf = async (uuid) => {
    const newName = window.prompt('Enter new name for the file');
    if(!newName) return;
    try{
      await axios.put(API_BASE+'/api/pdfs/rename/'+uuid, { name: newName });
      fetchList();
    }catch(err){ console.error(err); alert('Rename failed'); }
  };

  const deletePdf = async (uuid) => {
    if(!window.confirm('Delete this PDF?')) return;
    try{
      await axios.delete(API_BASE+'/api/pdfs/'+uuid);
      fetchList();
    }catch(err){ console.error(err); alert('Delete failed'); }
  };

  return (
    <div>
      <h2>My Library</h2>
      {user ? (
        <>
          <form onSubmit={upload}>
            <input type='file' accept='application/pdf' onChange={e=>setFile(e.target.files[0])} />
            <button type='submit'>Upload</button>
          </form>
          <ul>
            {files.map(f=>(
              <li key={f.uuid} style={{marginBottom:8}}>
                <strong>{f.originalName}</strong> &nbsp;
                - <Link to={'/viewer/'+f.uuid}>Open</Link> &nbsp;
                - <button onClick={()=>renamePdf(f.uuid)}>Rename</button> &nbsp;
                - <button onClick={()=>deletePdf(f.uuid)}>Delete</button>
              </li>
            ))}
          </ul>
        </>
      ) : <p>Please login to see your library.</p>}
    </div>
  );
}
