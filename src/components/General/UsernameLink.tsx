import { Link } from 'react-router-dom'

interface UsernameLinkProps {
  username: string
  className?: string
}

const UsernameLink = ({ username, className = '' }: UsernameLinkProps) => (
  <Link
    to={`/profile/@${encodeURIComponent(username)}`}
    className={`${className} hover:underline`.trim()}
    onClick={event => event.stopPropagation()}
  >
    @{username}
  </Link>
)

export default UsernameLink
