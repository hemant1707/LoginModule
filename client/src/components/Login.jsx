import { useState, useContext } from 'react';
import { Grid, Paper, TextField, Typography, Button, Link } from '@mui/material';
import { useNavigate, Link as RouterLink } from 'react-router-dom';
import { UserContext } from '../App';
import api from '../api';

export default function Login() {
	const { setUser } = useContext(UserContext);
	const [formData, setFormData] = useState({ email: '', password: '' });
	const navigate = useNavigate();
	const [busy, setBusy] = useState(false);

	const handleLogin = (e) => {
		e.preventDefault();
		if (busy) return; // a double click would send the request twice
		setBusy(true);
		api.post('/login', formData)
			.then((res) => {
				setUser(res.data);
				navigate('/home');
			})
			.catch((err) => { setBusy(false); alert(err.response?.data?.error || 'Login failed'); });
	};

	const onChange = (e) => {
		const { name, value } = e.target;
		setFormData((prevData) => ({
			...prevData,
			[name]: value
		}));
	};

	const row = { display: "flex", marginTop: "2rem", width: '90%' };

	return (
		<div>
			<Grid align="center">
				<Paper sx={{
					height: '60vh',
					width: {
						xs: '80vw',
						sm: '60vw',
						md: '40vw',
						lg: '20vw'
					}
				}}>
					<Typography variant="h5"> Login</Typography>
					<form onSubmit={handleLogin}>
						<TextField style={row} label="Email" variant="standard" type='email' name="email" onChange={onChange} required />
						<TextField style={row} label="Password" variant="standard" type='password' name="password" onChange={onChange} required />

						<Button style={row} type="submit" variant="contained" disabled={busy}>Submit</Button>
					</form>
					<p>New User? <Link component={RouterLink} to="/signup"> Register</Link></p>
				</Paper>
			</Grid>
		</div>
	);
}
