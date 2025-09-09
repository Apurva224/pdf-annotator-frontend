import React, {useState} from 'react';
import axios from 'axios';
import { useNavigate } from 'react-router-dom';
import { API_BASE } from '../config';
export default function Login(){ const [email,setEmail]=useState(''); const [pw,setPw]=useState(''); const navigate = useNavigate(); const onSubmit=async e=>{ e.preventDefault(); try{ const res = await axios.post(API_BASE+'/api/auth/login',{email, password: pw}); localStorage.setItem('token', res.data.token); localStorage.setItem('user', JSON.stringify(res.data.user)); alert('Logged in'); navigate('/'); }catch(err){ alert(err.response?.data?.error || err.message); } }; return (<form onSubmit={onSubmit}><h2>Login</h2><input value={email} onChange={e=>setEmail(e.target.value)} placeholder='Email' /><br/><input value={pw} onChange={e=>setPw(e.target.value)} placeholder='Password' type='password' /><br/><button type='submit'>Login</button></form>); }
