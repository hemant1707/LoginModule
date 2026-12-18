import { useContext } from 'react';
import { Button } from '@mui/material';
import { useNavigate } from 'react-router-dom';
import { UserContext } from '../App';
import api from '../api';

export default function Logout() {
	const navigate = useNavigate();
	const { setUser } = useContext(UserContext);
	const handleLogout = () => {
		api.post('/logout')
			.then(() => {
				setUser(null);
				navigate('/login');
			})
			.catch(() => alert('Logout failed'));
	};
	return <Button variant="contained" onClick={handleLogout}>Logout</Button>;
}
