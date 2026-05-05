import { FileText, Folder, Home } from 'lucide-react';
import { NavLink } from 'react-router-dom';

export default function Navigation({ items }) {
  return (
    <nav className="site-nav" aria-label="Primary navigation">
      <p className="side-menu-title">MENU</p>
      <ul className="nav-list">
        {items.map((item) => (
          <NavItem item={item} key={item.key} level={0} />
        ))}
      </ul>
    </nav>
  );
}

function NavItem({ item, level }) {
  const hasChildren = item.children.length > 0;
  const icon = item.route === '/' ? <Home size={16} /> : hasChildren ? <Folder size={16} /> : <FileText size={16} />;
  const label = item.route === '/' ? 'HOME' : item.label;

  if (!hasChildren) {
    return (
      <li className="nav-item">
        <NavLink className="nav-link" to={item.route} end={item.route === '/'}>
          {icon}
          <span>{label}</span>
        </NavLink>
      </li>
    );
  }

  return (
    <li className={`nav-item nav-item-folder nav-level-${level}`}>
      {item.route ? (
        <NavLink className="nav-link nav-folder-link" to={item.route}>
          {icon}
          <span>{label}</span>
        </NavLink>
      ) : (
        <span className="nav-link nav-folder-label">
          {icon}
          <span>{label}</span>
        </span>
      )}
      <ul className="nav-sublist">
        {item.children.map((child) => (
          <NavItem item={child} key={child.key} level={level + 1} />
        ))}
      </ul>
    </li>
  );
}
