"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import {
  ArrowLeft,
  Check,
  CheckCheck,
  Image as ImageIcon,
  MessageCircle,
  MoreHorizontal,
  Paperclip,
  Search,
  Send,
  ShoppingBag,
  X,
  ZoomIn,
} from "lucide-react";

type MessageType = "TEXT" | "IMG";

type Message = {
  id: string;
  type: MessageType;
  content?: string;
  imageUrl?: string;
  imageName?: string;
  sender: "CUSTOMER" | "SELLER";
  timestamp: string;
  read: boolean;
};

type Conversation = {
  id: string;
  customer: string;
  initials: string;
  product: string;
  productId: string;
  orderId?: string;
  price: number;
  lastMessage: string;
  lastMessageTime: string;
  unread: number;
  messages: Message[];
};

type FilterType = "ALL" | "UNREAD" | "PRODUCT";

const initialConversations: Conversation[] = [
  {
    id: "conversation-1",
    customer: "Clara Vance",
    initials: "C",
    product: "Minimalist Watch",
    productId: "PRD-001",
    price: 280,
    lastMessage: "Does the strap fit a 16cm wrist?",
    lastMessageTime: "2m",
    unread: 2,
    messages: [
      {
        id: "m-1",
        type: "TEXT",
        content:
          "Hi there, I'm considering the 38mm Minimalist Watch in brushed steel. Is the strap easily interchangeable?",
        sender: "CUSTOMER",
        timestamp: "10:14 AM",
        read: true,
      },
      {
        id: "m-2",
        type: "TEXT",
        content:
          "Hello Clara, yes — it uses standard 20mm quick-release spring bars so you can swap straps without tools.",
        sender: "SELLER",
        timestamp: "10:18 AM",
        read: true,
      },
      {
        id: "m-3",
        type: "TEXT",
        content:
          "That's great to hear. Does the included leather strap fit a 16cm wrist comfortably?",
        sender: "CUSTOMER",
        timestamp: "10:22 AM",
        read: false,
      },
    ],
  },
  {
    id: "conversation-2",
    customer: "Marcus Thorne",
    initials: "M",
    product: "Order #ST-4819",
    productId: "ORDER-4819",
    orderId: "ST-4819",
    price: 145,
    lastMessage: "Thank you, looking forward to delivery.",
    lastMessageTime: "1h",
    unread: 1,
    messages: [
      {
        id: "m-4",
        type: "TEXT",
        content: "Hello! I wanted to confirm if my order has been shipped.",
        sender: "CUSTOMER",
        timestamp: "09:32 AM",
        read: true,
      },
      {
        id: "m-5",
        type: "TEXT",
        content:
          "Hi Marcus! Your order has been shipped. You should receive it within 2–3 business days.",
        sender: "SELLER",
        timestamp: "09:45 AM",
        read: true,
      },
      {
        id: "m-6",
        type: "TEXT",
        content: "Thank you, looking forward to delivery.",
        sender: "CUSTOMER",
        timestamp: "10:02 AM",
        read: false,
      },
    ],
  },
  {
    id: "conversation-3",
    customer: "Elena Rostova",
    initials: "E",
    product: "Wireless Speaker",
    productId: "PRD-002",
    price: 89.99,
    lastMessage: "Is the power cable braided?",
    lastMessageTime: "Yesterday",
    unread: 0,
    messages: [
      {
        id: "m-7",
        type: "TEXT",
        content: "Is the power cable braided?",
        sender: "CUSTOMER",
        timestamp: "Yesterday",
        read: true,
      },
    ],
  },
  {
    id: "conversation-4",
    customer: "Julian Mercer",
    initials: "J",
    product: "Ceramic Vase",
    productId: "PRD-003",
    price: 64.5,
    lastMessage: "Arrived in perfect condition.",
    lastMessageTime: "May 14",
    unread: 0,
    messages: [
      {
        id: "m-8",
        type: "TEXT",
        content: "The package arrived today.",
        sender: "CUSTOMER",
        timestamp: "May 14",
        read: true,
      },
      {
        id: "m-9",
        type: "TEXT",
        content: "Everything looks perfect. Thank you!",
        sender: "CUSTOMER",
        timestamp: "May 14",
        read: true,
      },
    ],
  },
  {
    id: "conversation-5",
    customer: "Sora Takahashi",
    initials: "S",
    product: "Pour-Over Kettle",
    productId: "PRD-004",
    price: 119,
    lastMessage: "Can it be used on induction?",
    lastMessageTime: "May 11",
    unread: 0,
    messages: [
      {
        id: "m-10",
        type: "TEXT",
        content: "Can it be used on induction?",
        sender: "CUSTOMER",
        timestamp: "May 11",
        read: true,
      },
    ],
  },
  {
    id: "conversation-6",
    customer: "Amelia Brooks",
    initials: "A",
    product: "Leather Backpack",
    productId: "PRD-005",
    price: 159,
    lastMessage: "The package arrived damaged. Here is a photo.",
    lastMessageTime: "May 09",
    unread: 1,
    messages: [
      {
        id: "m-11",
        type: "TEXT",
        content:
          "Hello, unfortunately my package arrived with some damage.",
        sender: "CUSTOMER",
        timestamp: "11:20 AM",
        read: true,
      },
      {
        id: "m-12",
        type: "IMG",
        imageUrl:
          "https://images.unsplash.com/photo-1553062407-98eeb64c6a62?w=900&auto=format&fit=crop",
        imageName: "damaged-package.jpg",
        sender: "CUSTOMER",
        timestamp: "11:21 AM",
        read: false,
      },
    ],
  },
];

const quickReplies = [
  "Yes, fits 15–20cm wrists",
  "Ships within 24 hours",
  "Includes 2-year warranty",
];

const formatPrice = (value: number) =>
  new Intl.NumberFormat("en-US", {
    style: "currency",
    currency: "USD",
  }).format(value);

const getLastMessage = (conversation: Conversation) => {
  const last = conversation.messages[conversation.messages.length - 1];

  if (!last) return conversation.lastMessage;

  return last.type === "IMG"
    ? `📷 ${last.imageName || "Image"}`
    : last.content || "";
};

export default function MessagesPage() {
  const [conversations, setConversations] =
    useState<Conversation[]>(initialConversations);

  const [activeConversationId, setActiveConversationId] = useState<
    string | null
  >("conversation-1");

  const [search, setSearch] = useState("");
  const [filter, setFilter] = useState<FilterType>("ALL");
  const [productFilter, setProductFilter] = useState("ALL");
  const [messageInput, setMessageInput] = useState("");
  const [selectedImage, setSelectedImage] = useState<File | null>(null);
  const [imagePreview, setImagePreview] = useState<string | null>(null);
  const [previewImage, setPreviewImage] = useState<string | null>(null);
  const [showMobileChat, setShowMobileChat] = useState(false);

  const messagesEndRef = useRef<HTMLDivElement>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);
  const messageInputRef = useRef<HTMLInputElement>(null);

  const activeConversation = conversations.find(
    (conversation) => conversation.id === activeConversationId,
  );

  const unreadTotal = conversations.reduce(
    (total, conversation) => total + conversation.unread,
    0,
  );

  const filteredConversations = useMemo(() => {
    return conversations.filter((conversation) => {
      const matchesSearch =
        conversation.customer.toLowerCase().includes(search.toLowerCase()) ||
        conversation.product.toLowerCase().includes(search.toLowerCase()) ||
        conversation.lastMessage.toLowerCase().includes(search.toLowerCase());

      const matchesFilter =
        filter === "ALL" ||
        (filter === "UNREAD" && conversation.unread > 0) ||
        filter === "PRODUCT";

      const matchesProduct =
        productFilter === "ALL" ||
        conversation.productId === productFilter;

      return matchesSearch && matchesFilter && matchesProduct;
    });
  }, [conversations, search, filter, productFilter]);

  useEffect(() => {
    if (!imagePreview) return;

    return () => URL.revokeObjectURL(imagePreview);
  }, [imagePreview]);

  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [activeConversation?.messages.length, activeConversationId]);

  const selectConversation = (conversation: Conversation) => {
    setActiveConversationId(conversation.id);
    setShowMobileChat(true);

    setConversations((current) =>
      current.map((item) =>
        item.id === conversation.id
          ? {
              ...item,
              unread: 0,
              messages: item.messages.map((message) =>
                message.sender === "CUSTOMER"
                  ? { ...message, read: true }
                  : message,
              ),
            }
          : item,
      ),
    );
  };

  const handleImageSelection = (file?: File) => {
    if (!file) return;

    if (!file.type.startsWith("image/")) return;

    if (file.size > 8 * 1024 * 1024) {
      alert("The image must be smaller than 8 MB.");
      return;
    }

    if (imagePreview) URL.revokeObjectURL(imagePreview);

    setSelectedImage(file);
    setImagePreview(URL.createObjectURL(file));
  };

  const removeSelectedImage = () => {
    if (imagePreview) URL.revokeObjectURL(imagePreview);

    setSelectedImage(null);
    setImagePreview(null);

    if (fileInputRef.current) {
      fileInputRef.current.value = "";
    }
  };

  const sendMessage = () => {
    if (!activeConversationId) return;
    if (!messageInput.trim() && !selectedImage) return;

    const timestamp = new Date().toLocaleTimeString([], {
      hour: "2-digit",
      minute: "2-digit",
    });

    const newMessages: Message[] = [];

    if (messageInput.trim()) {
      newMessages.push({
        id: crypto.randomUUID(),
        type: "TEXT",
        content: messageInput.trim(),
        sender: "SELLER",
        timestamp,
        read: true,
      });
    }

    if (selectedImage && imagePreview) {
      newMessages.push({
        id: crypto.randomUUID(),
        type: "IMG",
        imageUrl: imagePreview,
        imageName: selectedImage.name,
        sender: "SELLER",
        timestamp,
        read: true,
      });
    }

    const lastMessage = selectedImage
      ? `📷 ${selectedImage.name}`
      : messageInput.trim();

    setConversations((current) =>
      current.map((conversation) =>
        conversation.id === activeConversationId
          ? {
              ...conversation,
              messages: [...conversation.messages, ...newMessages],
              lastMessage,
              lastMessageTime: "Now",
            }
          : conversation,
      ),
    );

    setMessageInput("");
    setSelectedImage(null);
    setImagePreview(null);

    if (fileInputRef.current) {
      fileInputRef.current.value = "";
    }
  };

  const sendQuickReply = (reply: string) => {
    setMessageInput(reply);
    messageInputRef.current?.focus();
  };

  const handleBackToList = () => {
    setShowMobileChat(false);
  };

  const filterButtonClass = (active: boolean) =>
    `rounded-full px-3 py-1.5 text-label-sm font-label whitespace-nowrap transition-colors duration-200 ${
      active
        ? "bg-ter text-on-ter"
        : "bg-sub text-on-sub-muted hover:bg-hover hover:text-ter"
    }`;

  return (
    <main className="min-w-0 flex-1 bg-sub px-3 py-5 sm:px-5 sm:py-6 md:p-8">
      <div className="mx-auto flex w-full max-w-[1200px] flex-col gap-5 sm:gap-6">
        {/* Page header */}
        <header className="flex flex-wrap items-center justify-between gap-3">
          <div className="min-w-0">
            <h1 className="font-headline text-headline-lg-mobile text-ter md:text-headline-lg">
              Messages
            </h1>
            <p className="mt-1 text-body-md text-on-sub-muted">
              Direct conversations with your customers
            </p>
          </div>

          <div className="flex items-center gap-2 rounded-full border border-border bg-primary px-3 py-2">
            <MessageCircle size={16} className="text-muted" />
            <span className="text-label-sm text-ter">
              {unreadTotal} unread
            </span>
          </div>
        </header>

        {/* Conversation workspace */}
        <section className="flex h-[calc(100dvh-180px)] min-h-[540px] max-h-[820px] overflow-hidden rounded-lg border border-border bg-primary sm:h-[680px] lg:h-[720px]">
          {/* Conversation list */}
          <aside
            className={`flex min-h-0 w-full shrink-0 flex-col border-r border-border sm:w-[280px] md:w-[310px] lg:w-[340px] ${
              showMobileChat ? "hidden sm:flex" : "flex"
            }`}
          >
            {/* Search and filters */}
            <div className="flex flex-col gap-3 border-b border-border p-3 sm:p-4">
              <div className="relative">
                <Search
                  size={17}
                  className="absolute left-3 top-1/2 -translate-y-1/2 text-muted"
                />

                <label htmlFor="thread-search" className="sr-only">
                  Search conversations
                </label>

                <input
                  id="thread-search"
                  type="search"
                  value={search}
                  onChange={(event) => setSearch(event.target.value)}
                  placeholder="Search messages..."
                  className="w-full rounded-full border border-border bg-primary py-2 pl-9 pr-3.5 text-body-md text-ter outline-none transition-colors placeholder:text-muted focus:border-ter"
                />
              </div>

              <div className="flex items-center gap-1.5 overflow-x-auto pb-1">
                <button
                  type="button"
                  onClick={() => {
                    setFilter("ALL");
                    setProductFilter("ALL");
                  }}
                  className={filterButtonClass(filter === "ALL")}
                >
                  All
                </button>

                <button
                  type="button"
                  onClick={() => {
                    setFilter("UNREAD");
                    setProductFilter("ALL");
                  }}
                  className={filterButtonClass(filter === "UNREAD")}
                >
                  Unread
                </button>

                <button
                  type="button"
                  onClick={() => setFilter("PRODUCT")}
                  className={filterButtonClass(filter === "PRODUCT")}
                >
                  By product
                </button>
              </div>

              {filter === "PRODUCT" && (
                <select
                  value={productFilter}
                  onChange={(event) => setProductFilter(event.target.value)}
                  className="w-full rounded-md border border-border bg-primary px-3 py-2 text-body-md text-ter outline-none focus:border-ter"
                >
                  <option value="ALL">All products</option>
                  {conversations.map((conversation) => (
                    <option
                      key={conversation.id}
                      value={conversation.productId}
                    >
                      {conversation.product}
                    </option>
                  ))}
                </select>
              )}
            </div>

            {/* Conversation items */}
            <div className="min-h-0 flex-1 divide-y divide-border overflow-y-auto">
              {filteredConversations.length > 0 ? (
                filteredConversations.map((conversation) => {
                  const isActive =
                    activeConversationId === conversation.id;

                  return (
                    <button
                      key={conversation.id}
                      type="button"
                      onClick={() => selectConversation(conversation)}
                      className={`flex w-full items-start gap-3 p-3 text-left transition-colors duration-200 sm:p-4 ${
                        isActive
                          ? "bg-sub"
                          : "hover:bg-sub/70"
                      }`}
                    >
                      <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full border border-border bg-primary text-label-lg font-label text-ter sm:h-11 sm:w-11">
                        {conversation.initials}
                      </div>

                      <div className="min-w-0 flex-1">
                        <div className="flex items-center justify-between gap-2">
                          <span className="truncate text-body-md font-label text-ter">
                            {conversation.customer}
                          </span>

                          <span className="shrink-0 text-label-sm text-muted">
                            {conversation.lastMessageTime}
                          </span>
                        </div>

                        <span className="mt-1 inline-flex max-w-full items-center gap-1 truncate rounded-full border border-border bg-primary px-2 py-0.5 text-label-sm text-ter">
                          <ShoppingBag
                            size={11}
                            className="shrink-0 text-muted"
                          />
                          <span className="truncate">
                            {conversation.product}
                          </span>
                        </span>

                        <div className="mt-1.5 flex items-center justify-between gap-2">
                          <p className="min-w-0 truncate text-sm text-muted">
                            {getLastMessage(conversation)}
                          </p>

                          {conversation.unread > 0 && (
                            <span
                              className="flex h-5 min-w-5 shrink-0 items-center justify-center rounded-full bg-ter px-1.5 text-[10px] font-label text-on-ter"
                              aria-label={`${conversation.unread} unread messages`}
                            >
                              {conversation.unread}
                            </span>
                          )}
                        </div>
                      </div>
                    </button>
                  );
                })
              ) : (
                <div className="flex h-full flex-col items-center justify-center px-5 py-10 text-center">
                  <div className="mb-3 flex h-11 w-11 items-center justify-center rounded-full border border-border bg-sub text-muted">
                    <Search size={19} />
                  </div>

                  <p className="text-body-md font-label text-ter">
                    No conversations found
                  </p>

                  <p className="mt-1 max-w-[220px] text-sm text-muted">
                    Try another search or change the selected filter.
                  </p>

                  <button
                    type="button"
                    onClick={() => {
                      setSearch("");
                      setFilter("ALL");
                      setProductFilter("ALL");
                    }}
                    className="mt-3 text-label-sm font-label text-ter underline underline-offset-4"
                  >
                    Clear filters
                  </button>
                </div>
              )}
            </div>

            <div className="border-t border-border px-4 py-3">
              <p className="text-label-sm text-muted">
                {filteredConversations.length} conversations
              </p>
            </div>
          </aside>

          {/* Conversation panel */}
          <div
            className={`min-w-0 flex-1 flex-col ${
              showMobileChat ? "flex" : "hidden sm:flex"
            }`}
          >
            {activeConversation ? (
              <>
                {/* Chat header */}
                <div className="flex flex-wrap items-center justify-between gap-3 border-b border-border px-3 py-3 sm:px-4 sm:py-4 md:px-6">
                  <div className="flex min-w-0 items-center gap-2.5 sm:gap-3">
                    <button
                      type="button"
                      onClick={handleBackToList}
                      className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-sub text-ter transition-colors hover:bg-hover sm:hidden"
                      aria-label="Back to conversations"
                    >
                      <ArrowLeft size={18} />
                    </button>

                    <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full border border-border bg-sub text-label-lg font-label text-ter">
                      {activeConversation.initials}
                    </div>

                    <div className="min-w-0">
                      <h2 className="truncate text-body-md font-label text-ter">
                        {activeConversation.customer}
                      </h2>

                      <p className="truncate text-label-sm text-muted">
                        {activeConversation.product} ·{" "}
                        {formatPrice(activeConversation.price)}
                      </p>
                    </div>
                  </div>

                  <div className="flex shrink-0 items-center gap-2">
                    {activeConversation.orderId && (
                      <span className="hidden rounded-full border border-border bg-sub px-3 py-1.5 text-label-sm text-ter md:inline-flex">
                        Order #{activeConversation.orderId}
                      </span>
                    )}

                    <button
                      type="button"
                      title="More options"
                      className="flex h-9 w-9 items-center justify-center rounded-full text-muted transition-colors hover:bg-sub hover:text-ter"
                    >
                      <MoreHorizontal size={20} />
                    </button>
                  </div>
                </div>

                {/* Product context */}
                <div className="flex flex-wrap items-center justify-between gap-2 border-b border-border bg-sub/50 px-4 py-2.5 sm:px-6">
                  <div className="flex min-w-0 items-center gap-2 text-label-sm text-on-sub-muted">
                    <ShoppingBag size={14} className="shrink-0" />
                    <span className="truncate">
                      Conversation about{" "}
                      <span className="font-label text-ter">
                        {activeConversation.product}
                      </span>
                    </span>
                  </div>

                  <span className="shrink-0 text-label-sm text-muted">
                    {formatPrice(activeConversation.price)}
                  </span>
                </div>

                {/* Message stream */}
                <div className="flex min-h-0 flex-1 flex-col gap-4 overflow-y-auto px-3 py-4 sm:px-5 sm:py-5 md:px-6">
                  <div className="mx-auto rounded-full bg-sub px-3 py-1 text-label-sm text-muted">
                    Conversation history
                  </div>

                  {activeConversation.messages.map((message) => {
                    const isSeller = message.sender === "SELLER";

                    return (
                      <div
                        key={message.id}
                        className={`flex w-full flex-col gap-1 ${
                          isSeller
                            ? "items-end"
                            : "items-start"
                        }`}
                      >
                        <div
                          className={`flex max-w-[90%] flex-col gap-1 sm:max-w-[80%] lg:max-w-[75%] ${
                            isSeller ? "items-end" : "items-start"
                          }`}
                        >
                          {message.type === "TEXT" ? (
                            <div
                              className={`rounded-2xl px-3.5 py-2.5 text-body-md leading-relaxed break-words sm:px-4 sm:py-3 ${
                                isSeller
                                  ? "rounded-br-sm bg-ter text-on-ter"
                                  : "rounded-bl-sm bg-sub text-ter"
                              }`}
                            >
                              {message.content}
                            </div>
                          ) : (
                            <button
                              type="button"
                              onClick={() =>
                                message.imageUrl &&
                                setPreviewImage(message.imageUrl)
                              }
                              className={`group relative max-w-full overflow-hidden rounded-xl border border-border ${
                                isSeller ? "rounded-br-sm" : "rounded-bl-sm"
                              }`}
                            >
                              {message.imageUrl && (
                                <img
                                  src={message.imageUrl}
                                  alt={message.imageName || "Message attachment"}
                                  className="max-h-[260px] max-w-full object-cover sm:max-h-[320px]"
                                />
                              )}

                              <span className="absolute inset-0 flex items-center justify-center bg-ter/0 text-on-ter opacity-0 transition-all group-hover:bg-ter/30 group-hover:opacity-100">
                                <ZoomIn size={24} />
                              </span>

                              {message.imageName && (
                                <span className="block truncate bg-sub px-3 py-2 text-left text-label-sm text-ter">
                                  <ImageIcon
                                    size={13}
                                    className="mr-1 inline"
                                  />
                                  {message.imageName}
                                </span>
                              )}
                            </button>
                          )}

                          <div className="flex items-center gap-1 px-1 text-label-sm text-muted">
                            <span>{message.timestamp}</span>

                            {isSeller && (
                              message.read ? (
                                <CheckCheck size={13} />
                              ) : (
                                <Check size={13} />
                              )
                            )}
                          </div>
                        </div>
                      </div>
                    );
                  })}

                  <div ref={messagesEndRef} />
                </div>

                {/* Quick replies */}
                <div className="flex flex-wrap items-center gap-2 px-3 pt-3 sm:px-5 md:px-6">
                  {quickReplies.map((reply) => (
                    <button
                      key={reply}
                      type="button"
                      onClick={() => sendQuickReply(reply)}
                      className="rounded-full bg-sub px-3 py-1.5 text-left text-label-sm text-on-sub-muted transition-colors hover:bg-hover hover:text-ter"
                    >
                      {reply}
                    </button>
                  ))}
                </div>

                {/* Image preview */}
                {imagePreview && (
                  <div className="mx-3 mt-3 flex items-center gap-3 rounded-lg border border-border bg-sub p-3 sm:mx-5 md:mx-6">
                    <div className="relative h-14 w-14 shrink-0 overflow-hidden rounded-md border border-border">
                      <img
                        src={imagePreview}
                        alt="Selected attachment preview"
                        className="h-full w-full object-cover"
                      />
                    </div>

                    <div className="min-w-0 flex-1">
                      <p className="truncate text-label-sm font-label text-ter">
                        {selectedImage?.name}
                      </p>
                      <p className="text-label-sm text-muted">
                        {selectedImage
                          ? `${(selectedImage.size / 1024 / 1024).toFixed(2)} MB`
                          : "Image attachment"}
                      </p>
                    </div>

                    <button
                      type="button"
                      onClick={removeSelectedImage}
                      className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full text-muted transition-colors hover:bg-hover hover:text-ter"
                      aria-label="Remove image"
                    >
                      <X size={17} />
                    </button>
                  </div>
                )}

                {/* Message composer */}
                <div className="mt-3 border-t border-border p-3 sm:p-4 md:px-6">
                  <div className="flex items-center gap-2 sm:gap-3">
                    <input
                      ref={fileInputRef}
                      type="file"
                      accept="image/*"
                      className="hidden"
                      onChange={(event) =>
                        handleImageSelection(event.target.files?.[0])
                      }
                    />

                    <button
                      type="button"
                      onClick={() => fileInputRef.current?.click()}
                      title="Attach image"
                      className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-sub text-ter transition-colors hover:bg-hover"
                    >
                      <Paperclip size={18} />
                    </button>

                    <label htmlFor="message-input" className="sr-only">
                      Write a message
                    </label>

                    <input
                      ref={messageInputRef}
                      id="message-input"
                      type="text"
                      value={messageInput}
                      onChange={(event) => setMessageInput(event.target.value)}
                      onKeyDown={(event) => {
                        if (event.key === "Enter" && !event.shiftKey) {
                          event.preventDefault();
                          sendMessage();
                        }
                      }}
                      placeholder={`Write a reply to ${activeConversation.customer}...`}
                      className="min-w-0 flex-1 rounded-full border border-border bg-primary px-4 py-2.5 text-body-md text-ter outline-none transition-colors placeholder:text-muted focus:border-ter"
                    />

                    <button
                      type="button"
                      onClick={sendMessage}
                      disabled={!messageInput.trim() && !selectedImage}
                      className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-ter text-on-ter transition-colors hover:opacity-90 disabled:cursor-not-allowed disabled:opacity-40 sm:w-auto sm:px-5"
                    >
                      <Send size={17} className="sm:hidden" />
                      <span className="hidden text-label-lg font-label sm:inline">
                        Send
                      </span>
                    </button>
                  </div>

                  <p className="mt-2 pl-1 text-label-sm text-muted">
                    You can send text messages and images. Maximum image size: 8 MB.
                  </p>
                </div>
              </>
            ) : (
              /* Empty selection state */
              <div className="flex min-h-0 flex-1 flex-col items-center justify-center px-5 py-10 text-center sm:px-8">
                <div className="mb-4 flex h-14 w-14 items-center justify-center rounded-full border border-border bg-sub text-on-sub-muted">
                  <MessageCircle size={24} />
                </div>

                <h2 className="font-title text-title-md text-ter">
                  Select a conversation
                </h2>

                <p className="mt-2 max-w-xs text-sm leading-relaxed text-muted">
                  Choose a customer thread from the left to view messages and
                  reply.
                </p>
              </div>
            )}
          </div>
        </section>

        <p className="px-1 text-label-sm text-muted">
          Keep your conversations on the platform to maintain a clear
          communication history with your customers.
        </p>
      </div>

      {/* Image lightbox */}
      {previewImage && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-ter/80 p-3 backdrop-blur-sm sm:p-6"
          onClick={() => setPreviewImage(null)}
        >
          <div
            className="relative flex max-h-[90dvh] max-w-[1000px] items-center justify-center"
            onClick={(event) => event.stopPropagation()}
          >
            <button
              type="button"
              onClick={() => setPreviewImage(null)}
              className="absolute -right-2 -top-2 z-10 flex h-9 w-9 items-center justify-center rounded-full border border-border bg-primary text-ter shadow-lg transition-colors hover:bg-hover sm:-right-4 sm:-top-4"
              aria-label="Close image preview"
            >
              <X size={19} />
            </button>

            <img
              src={previewImage}
              alt="Expanded message attachment"
              className="max-h-[85dvh] max-w-full rounded-lg border border-border bg-primary object-contain"
            />
          </div>
        </div>
      )}
    </main>
  );
}