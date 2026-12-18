import { useContext } from 'react'
import { AppBar, Toolbar, Typography, Button } from '@mui/material';
import { Link } from 'react-router-dom'
import Logout from './Logout';
import { UserContext } from '../App';

export default function NavBar() {
	const { user } = useContext(UserContext);

	return (
		<>
			<AppBar>
				<Toolbar>
					<Typography variant="h5" sx={{ flexGrow: 1 }}> Login/Registration Form</Typography>
					{!user ?
						<>
							<Button variant="contained" to="/login" component={Link}>Login</Button>
							<Button variant="contained" to="/signup" component={Link}>Signup</Button>
						</>
						:
						<Logout />
					}
				</Toolbar>
			</AppBar>
		</>
	)
}
