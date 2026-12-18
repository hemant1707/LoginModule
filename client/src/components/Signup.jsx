import {useState} from 'react'
import { Grid, Paper, TextField, Typography, Button, Link } from '@mui/material';
import {useNavigate, Link as RouterLink} from 'react-router-dom'
import api from '../api';

export default function Signup() {
	const [formData, setFormData]=useState({});
	const navigate = useNavigate();
	const [busy, setBusy] = useState(false);
	const handleSubmit = (e) => {
		e.preventDefault();
		if (busy) return; // a double click would send the request twice
		setBusy(true);
		api.post('/signup', formData)
			.then(() => navigate('/login'))
			.catch((err) => { setBusy(false); alert(err.response?.data?.error || 'Signup failed'); });
	}
	const onChange = (e)=>{
		const {name, value} = e.target;
		setFormData((preData)=>({
			...preData,
			[name]:value
		}))
	}
	const row = { display: "flex", marginTop: "2rem", width:'90%' };	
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
					<Typography variant="h5"> Signup</Typography>
					<form onSubmit={handleSubmit}>
						<TextField style={row} id="standard-basic" label="Name" variant="standard" name="name" onChange={onChange} required/>
						<TextField style={row} id="standard-basic" label="Email" variant="standard" type='email' name="email" onChange={onChange} required/>
						<TextField style={row} id="standard-basic" label="Password" variant="standard" type='password' name="password" onChange={onChange} required/>
						<Button style={row} type="submit" variant="contained" disabled={busy}>Submit</Button>
					</form>
					<p>Already have an account?<Link component={RouterLink} to="/login"> Login</Link></p>
				</Paper>
			</Grid>
		</div>
	)
}
