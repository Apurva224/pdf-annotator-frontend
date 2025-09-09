import React from 'react';
import { BrowserRouter, Routes, Route, Link } from 'react-router-dom';
import Signup from './pages/Signup';
import Login from './pages/Login';
import Dashboard from './pages/Dashboard';
import Viewer from './pages/Viewer';
export default function App(){ return (<BrowserRouter><nav style={{padding:12, background:'#222', color:'#fff'}}><Link to='/' style={{color:'#fff', marginRight:12}}>Home</Link><Link to='/signup' style={{color:'#fff', marginRight:12}}>Signup</Link><Link to='/login' style={{color:'#fff'}}>Login</Link></nav><div className='container'><Routes><Route path='/' element={<Dashboard/>} /><Route path='/signup' element={<Signup/>} /><Route path='/login' element={<Login/>} /><Route path='/viewer/:uuid' element={<Viewer/>} /></Routes></div></BrowserRouter>); }
