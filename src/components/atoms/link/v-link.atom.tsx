import { ReactNode } from 'react';
import { Link } from 'react-router-dom';

type VLinkToProps = DefaultProps & {
  to: string;
  className?: string;
  children: ReactNode;
};

function VLink({ to, className, children }: VLinkToProps) {
  return (
    <Link to={to} className={`text-md text-dc-accent-1 font-[500] ${className}`}>
      {children}
    </Link>
  );
}

export { VLink };
