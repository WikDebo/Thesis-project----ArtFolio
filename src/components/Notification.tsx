import { useEffect, useRef, useState } from "react";
import type { INotifications } from "../types/notifications.type";
import NotificationsService from "../services/notifications.service";

interface DropdownProps {
  items: INotifications[];
}
const Notification: React.FC<DropdownProps> = ({ items }) => {
  const [open, setOpen] = useState(false);
  const [localItems, setLocalItems] = useState(items);

  const menuRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    setLocalItems(items);
  }, [items]);

  const handleToggle = () => {
    setOpen((prev) => !prev);
  };

  const markAsRead = async (id: number) => {
    try {
      await NotificationsService.markAsRead(id);

      setLocalItems((prev) => prev.filter((n) => n.id !== id));
    } catch (err) {
      console.error("Failed to mark as read", err);
    }
  };

  useEffect(() => {
    const handler = (event: MouseEvent | TouchEvent) => {
      if (
        open &&
        menuRef.current &&
        !menuRef.current.contains(event.target as Node)
      ) {
        setOpen(false);
      }
    };

    document.addEventListener("mousedown", handler);
    document.addEventListener("touchstart", handler);
    return () => {
      document.removeEventListener("mousedown", handler);
      document.removeEventListener("touchstart", handler);
    };
  }, [open]);

  return (
    <div className="header__right-setup" ref={menuRef}>
      <button className="btn-special btn-bell" onClick={handleToggle}>
        <div>
          {localItems.some((n) => !n.read) && (
            <span className="notif-active"></span>
          )}
          <span className="material-symbols-outlined">notifications</span>
        </div>
      </button>

      {open && (
        <div className="notif-dropdown">
          <ul className="notif-dropdown-ul">
            {localItems.length === 0 && (
              <li className="empty">No notifications</li>
            )}

            {localItems.map((item) => (
              <li
                key={item.id}
                className={`notif-item ${item.read ? "read" : "unread"}`}
              >
                {!item.read && (
                  <button
                    className="btn-special"
                    onClick={() => markAsRead(item.id)}
                  >
                    <span className="material-symbols-outlined">
                      check_small
                    </span>
                  </button>
                )}

                <p className="small">
                  {item.sender?.username} {item.template.content}
                  <br></br>
                  {new Date(item.createdAt).toLocaleDateString()}
                </p>
              </li>
            ))}
          </ul>
        </div>
      )}
    </div>
  );
};

export default Notification;
