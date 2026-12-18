import { useContext } from 'react';
import { UserContext } from '../App';

export default function Home() {
	const { user } = useContext(UserContext);
	return (
		<center>
			<h1>Welcome, {user.name}!</h1>
			<p>Email: {user.email}</p>
		</center>
	);
}
