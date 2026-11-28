import {
  CheckCircle2,
  Mail,
  MessageSquare,
  Search,
  Trash2,
  X,
} from "lucide-react";
import {
  useCallback,
  useEffect,
  useMemo,
  useState,
} from "react";

import { adminRequest } from "../api/adminApi";
import { useAdminAuth } from "../context/AdminAuthContext";

import "../styles/contact-messages.css";

interface ContactMessage {
  id: number;
  name: string;
  email: string;
  phone: string;
  subject: string;
  message: string;
  is_read: boolean;
  created_at: string;
}

function ContactMessages() {
  const {
    isAuthenticated,
    accessToken,
  } = useAdminAuth();

  const [messages, setMessages] =
    useState<ContactMessage[]>([]);

  const [search, setSearch] =
    useState("");

  const [filter, setFilter] = useState<
    "all" | "unread" | "read"
  >("all");

  const [selectedMessage, setSelectedMessage] =
    useState<ContactMessage | null>(null);

  const [isLoading, setIsLoading] =
    useState(true);

  const [error, setError] =
    useState("");

  const [actionLoading, setActionLoading] =
    useState<number | null>(null);

  const loadMessages = useCallback(
    async () => {
      if (!accessToken || !isAuthenticated) {
        return;
      }

      setIsLoading(true);
      setError("");

      try {
        const params =
          new URLSearchParams();

        if (search.trim()) {
          params.set(
            "search",
            search.trim()
          );
        }

        if (filter === "unread") {
          params.set(
            "is_read",
            "false"
          );
        }

        if (filter === "read") {
          params.set(
            "is_read",
            "true"
          );
        }

        const query =
          params.toString();

        const response =
          await adminRequest<
            ContactMessage[]
          >(
            `/contact-messages/${
              query ? `?${query}` : ""
            }`,
            {
              method: "GET",
              token: accessToken,
            }
          );

        setMessages(response);
      } catch (requestError) {
        setError(
          requestError instanceof Error
            ? requestError.message
            : "Unable to load contact messages."
        );
      } finally {
        setIsLoading(false);
      }
    },
    [
      accessToken,
      filter,
      isAuthenticated,
      search,
    ]
  );

  useEffect(() => {
    if (!accessToken || !isAuthenticated) {
      return;
    }

    const timer =
      window.setTimeout(() => {
        loadMessages();
      }, 250);

    return () => {
      window.clearTimeout(timer);
    };
  }, [
    accessToken,
    isAuthenticated,
    loadMessages,
  ]);

  const unreadCount = useMemo(
    () =>
      messages.filter(
        (message) =>
          !message.is_read
      ).length,
    [messages]
  );

  const markAsRead = async (
    message: ContactMessage,
    isRead: boolean
  ) => {
    if (!accessToken) {
      return;
    }

    setActionLoading(message.id);
    setError("");

    try {
      const updated =
        await adminRequest<ContactMessage>(
          `/contact-messages/${message.id}/read-status/`,
          {
            method: "PATCH",
            token: accessToken,
            body: JSON.stringify({
              is_read: isRead,
            }),
          }
        );

      setMessages((current) =>
        current.map((item) =>
          item.id === updated.id
            ? updated
            : item
        )
      );

      setSelectedMessage((current) =>
        current?.id === updated.id
          ? updated
          : current
      );
    } catch (requestError) {
      setError(
        requestError instanceof Error
          ? requestError.message
          : "Unable to update message status."
      );
    } finally {
      setActionLoading(null);
    }
  };

  const deleteMessage = async (
    message: ContactMessage
  ) => {
    if (!accessToken) {
      return;
    }

    const confirmed =
      window.confirm(
        `Delete the message from ${message.name}?`
      );

    if (!confirmed) {
      return;
    }

    setActionLoading(message.id);
    setError("");

    try {
      await adminRequest(
        `/contact-messages/${message.id}/`,
        {
          method: "DELETE",
          token: accessToken,
        }
      );

      setMessages((current) =>
        current.filter(
          (item) =>
            item.id !== message.id
        )
      );

      setSelectedMessage((current) =>
        current?.id === message.id
          ? null
          : current
      );
    } catch (requestError) {
      setError(
        requestError instanceof Error
          ? requestError.message
          : "Unable to delete message."
      );
    } finally {
      setActionLoading(null);
    }
  };

  const openMessage = async (
    message: ContactMessage
  ) => {
    setSelectedMessage(message);

    if (!message.is_read) {
      await markAsRead(
        message,
        true
      );
    }
  };

  const formatDate = (
    value: string
  ) => {
    const date = new Date(value);

    if (
      Number.isNaN(
        date.getTime()
      )
    ) {
      return value;
    }

    return new Intl.DateTimeFormat(
      "en-PK",
      {
        dateStyle: "medium",
        timeStyle: "short",
      }
    ).format(date);
  };

  return (
    <section className="contact-messages-page">
      <div className="contact-messages-header">
        <div>
          <span className="contact-messages-eyebrow">
            Customer Communication
          </span>

          <h1>Contact Messages</h1>

          <p>
            Review and manage messages submitted
            through the Pizza Palace contact form.
          </p>
        </div>

        <div className="contact-messages-summary">
          <div className="contact-messages-summary-icon">
            <MessageSquare size={20} />
          </div>

          <div>
            <strong>{unreadCount}</strong>
            <span>Unread</span>
          </div>
        </div>
      </div>

      <div className="contact-messages-toolbar">
        <div className="contact-messages-search">
          <Search size={17} />

          <input
            type="search"
            placeholder="Search messages..."
            value={search}
            onChange={(event) =>
              setSearch(
                event.target.value
              )
            }
          />
        </div>

        <div className="contact-messages-filters">
          <button
            type="button"
            className={
              filter === "all"
                ? "is-active"
                : ""
            }
            onClick={() =>
              setFilter("all")
            }
          >
            All
          </button>

          <button
            type="button"
            className={
              filter === "unread"
                ? "is-active"
                : ""
            }
            onClick={() =>
              setFilter("unread")
            }
          >
            Unread
          </button>

          <button
            type="button"
            className={
              filter === "read"
                ? "is-active"
                : ""
            }
            onClick={() =>
              setFilter("read")
            }
          >
            Read
          </button>
        </div>
      </div>

      {error && (
        <div className="contact-messages-error">
          {error}
        </div>
      )}

      <div className="contact-messages-card">
        {isLoading ? (
          <div className="contact-messages-state">
            Loading contact messages...
          </div>
        ) : messages.length === 0 ? (
          <div className="contact-messages-empty">
            <div className="contact-messages-empty-icon">
              <Mail size={24} />
            </div>

            <h3>No messages found</h3>

            <p>
              Customer contact messages will appear
              here when they are submitted.
            </p>
          </div>
        ) : (
          <div className="contact-messages-list">
            {messages.map(
              (message) => (
                <article
                  key={message.id}
                  className={`contact-message-row ${
                    message.is_read
                      ? "contact-message-row--read"
                      : "contact-message-row--unread"
                  }`}
                  onClick={() =>
                    openMessage(message)
                  }
                >
                  <div className="contact-message-avatar">
                    {message.name
                      .charAt(0)
                      .toUpperCase()}
                  </div>

                  <div className="contact-message-main">
                    <div className="contact-message-top">
                      <strong>
                        {message.name}
                      </strong>

                      <time>
                        {formatDate(
                          message.created_at
                        )}
                      </time>
                    </div>

                    <div className="contact-message-subject">
                      {message.subject ||
                        "No subject"}
                    </div>

                    <p>
                      {message.message}
                    </p>
                  </div>

                  <div className="contact-message-status">
                    {message.is_read ? (
                      <span className="contact-message-read">
                        <CheckCircle2
                          size={15}
                        />
                        Read
                      </span>
                    ) : (
                      <span className="contact-message-unread">
                        New
                      </span>
                    )}
                  </div>
                </article>
              )
            )}
          </div>
        )}
      </div>

      {selectedMessage && (
        <div
          className="contact-message-modal-backdrop"
          onClick={() =>
            setSelectedMessage(null)
          }
        >
          <div
            className="contact-message-modal"
            onClick={(event) =>
              event.stopPropagation()
            }
          >
            <div className="contact-message-modal-header">
              <div>
                <span>
                  Customer Message
                </span>

                <h2>
                  {selectedMessage.subject ||
                    "No subject"}
                </h2>
              </div>

              <button
                type="button"
                onClick={() =>
                  setSelectedMessage(null)
                }
                aria-label="Close message"
              >
                <X size={20} />
              </button>
            </div>

            <div className="contact-message-details">
              <div>
                <span>Name</span>

                <strong>
                  {selectedMessage.name}
                </strong>
              </div>

              <div>
                <span>Email</span>

                <strong>
                  {selectedMessage.email}
                </strong>
              </div>

              {selectedMessage.phone && (
                <div>
                  <span>Phone</span>

                  <strong>
                    {selectedMessage.phone}
                  </strong>
                </div>
              )}

              <div>
                <span>Received</span>

                <strong>
                  {formatDate(
                    selectedMessage.created_at
                  )}
                </strong>
              </div>
            </div>

            <div className="contact-message-content">
              <span>Message</span>

              <p>
                {selectedMessage.message}
              </p>
            </div>

            <div className="contact-message-modal-actions">
              <button
                type="button"
                className="contact-message-secondary-button"
                disabled={
                  actionLoading ===
                  selectedMessage.id
                }
                onClick={() =>
                  markAsRead(
                    selectedMessage,
                    !selectedMessage.is_read
                  )
                }
              >
                <CheckCircle2 size={16} />

                {selectedMessage.is_read
                  ? "Mark as Unread"
                  : "Mark as Read"}
              </button>

              <button
                type="button"
                className="contact-message-delete-button"
                disabled={
                  actionLoading ===
                  selectedMessage.id
                }
                onClick={() =>
                  deleteMessage(
                    selectedMessage
                  )
                }
              >
                <Trash2 size={16} />
                Delete
              </button>
            </div>
          </div>
        </div>
      )}
    </section>
  );
}

export default ContactMessages;