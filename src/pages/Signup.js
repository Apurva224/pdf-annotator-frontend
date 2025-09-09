import React, {useState} from 'react';
import axios from 'axios';
import { API_BASE } from '../config';
export default function Signup(){ const [email,setEmail]=useState(''); const [pw,setPw]=useState(''); const onSubmit=async e=>{ e.preventDefault(); try{ const res = await axios.post(API_BASE+'/api/auth/signup',{email, password: pw}); alert('Signed up.'); }catch(err){ alert(err.response?.data?.error || err.message); } }; return (<form onSubmit={onSubmit}><h2>Signup</h2><input value={email} onChange={e=>setEmail(e.target.value)} placeholder='Email' /><br/><input value={pw} onChange={e=>setPw(e.target.value)} placeholder='Password' type='password' /><br/><button type='submit'>Signup</button></form>); }
