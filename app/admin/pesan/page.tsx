"use client"

import { useEffect, useState } from "react"
import { 
  Mail, 
  Phone, 
  Calendar, 
  Trash2, 
  CheckCircle, 
  Search, 
  AlertCircle,
  MessageSquare,
  Eye,
  EyeOff
} from "lucide-react"
import { createClient } from "@/lib/supabase/client"
import { generateWhatsAppLink } from "@/lib/utils"
import { toast } from "sonner"
import { showConfirm } from "@/lib/swal"
import { Input } from "@/components/ui/input"
import { Button } from "@/components/ui/button"

interface ContactMessage {
  id: string
  name: string
  email: string | null
  phone: string | null
  message: string
  is_read: boolean
  created_at: string
}

export default function AdminMessagesPage() {
  const [messages, setMessages] = useState<ContactMessage[]>([])
  const [isLoading, setIsLoading] = useState(true)
  const [search, setSearch] = useState("")
  const [statusFilter, setStatusFilter] = useState<"all" | "unread" | "read">("all")
  const [selectedMessage, setSelectedMessage] = useState<ContactMessage | null>(null)

  const supabase = createClient()

  const fetchMessages = async () => {
    setIsLoading(true)
    try {
      const { data, error } = await supabase
        .from("contact_messages")
        .select("*")
        .order("created_at", { ascending: false })

      if (error) throw error
      setMessages(data as ContactMessage[] || [])
    } catch (error) {
      console.error("Error fetching messages:", error)
      setMessages([])
    } finally {
      setIsLoading(false)
    }
  }

  useEffect(() => {
    let active = true
    const timer = setTimeout(() => {
      if (active) {
        fetchMessages()
      }
    }, 0)
    return () => {
      active = false
      clearTimeout(timer)
    }
  }, [])

  // Update selected message if messages state changes (e.g. status changes)
  useEffect(() => {
    if (selectedMessage) {
      const updated = messages.find(m => m.id === selectedMessage.id)
      if (updated) {
        setSelectedMessage(updated)
      } else {
        setSelectedMessage(null)
      }
    }
  }, [messages])

  // Mark message as read
  const handleToggleRead = async (message: ContactMessage) => {
    const newReadState = !message.is_read
    
    // Optimistic UI Update
    setMessages(prev => prev.map(m => m.id === message.id ? { ...m, is_read: newReadState } : m))
    
    try {
      const { error } = await supabase
        .from("contact_messages")
        .update({ is_read: newReadState })
        .eq("id", message.id)

      if (error) throw error
      
      toast.success(newReadState ? "Pesan ditandai dibaca" : "Pesan ditandai belum dibaca")
      // Trigger sidebar update
      window.dispatchEvent(new Event("messages-updated"))
    } catch (error) {
      // Rollback on failure
      setMessages(prev => prev.map(m => m.id === message.id ? { ...m, is_read: !newReadState } : m))
      toast.error("Gagal memperbarui status pesan")
    }
  }

  // Delete message
  const handleDeleteMessage = async (messageId: string) => {
    const result = await showConfirm(
      "Hapus Pesan",
      "Apakah Anda yakin ingin menghapus pesan ini secara permanen?",
      "Ya, Hapus",
      "Batal"
    )
    if (!result.isConfirmed) return

    // Save previous state for rollback
    const prevMessages = [...messages]
    
    // Optimistic UI Update
    setMessages(prev => prev.filter(m => m.id !== messageId))
    if (selectedMessage?.id === messageId) {
      setSelectedMessage(null)
    }

    try {
      const { error } = await supabase
        .from("contact_messages")
        .delete()
        .eq("id", messageId)

      if (error) throw error
      toast.success("Pesan berhasil dihapus")
      window.dispatchEvent(new Event("messages-updated"))
    } catch (error) {
      setMessages(prevMessages)
      toast.error("Gagal menghapus pesan")
    }
  }

  // Auto-read on select
  const handleSelectMessage = (message: ContactMessage) => {
    setSelectedMessage(message)
    if (!message.is_read) {
      handleToggleRead(message)
    }
  }

  // Filter messages
  const filteredMessages = messages.filter(m => {
    const matchSearch = 
      m.name.toLowerCase().includes(search.toLowerCase()) || 
      (m.email?.toLowerCase().includes(search.toLowerCase()) ?? false) || 
      m.message.toLowerCase().includes(search.toLowerCase())
    
    if (!matchSearch) return false

    if (statusFilter === "unread") return !m.is_read
    if (statusFilter === "read") return m.is_read
    return true
  })

  // Statistics
  const totalCount = messages.length
  const unreadCount = messages.filter(m => !m.is_read).length
  const readCount = messages.filter(m => m.is_read).length

  // Date formatting
  const formatDate = (dateStr: string) => {
    const date = new Date(dateStr)
    return date.toLocaleString("id-ID", {
      day: "2-digit",
      month: "short",
      year: "numeric",
      hour: "2-digit",
      minute: "2-digit"
    })
  }

  return (
    <div className="space-y-6 text-left">
      {/* Header Summary Cards */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        {/* Total Card */}
        <div className="p-5 rounded-[18px] bg-white border border-slate-200 shadow-sm flex items-center justify-between">
          <div>
            <p className="text-xs font-semibold text-slate-400 uppercase tracking-wider">Total Pesan</p>
            <h3 className="text-2xl font-bold text-slate-800 mt-1">{isLoading ? "..." : totalCount}</h3>
          </div>
          <div className="w-10 h-10 rounded-xl bg-blue-50 flex items-center justify-center text-blue-600">
            <Mail className="w-5 h-5" />
          </div>
        </div>

        {/* Unread Card */}
        <div className="p-5 rounded-[18px] bg-white border border-slate-200 shadow-sm flex items-center justify-between">
          <div>
            <p className="text-xs font-semibold text-slate-400 uppercase tracking-wider">Pesan Belum Dibaca</p>
            <h3 className="text-2xl font-bold text-amber-600 mt-1">{isLoading ? "..." : unreadCount}</h3>
          </div>
          <div className="w-10 h-10 rounded-xl bg-amber-50 flex items-center justify-center text-amber-600">
            <AlertCircle className="w-5 h-5" />
          </div>
        </div>

        {/* Read Card */}
        <div className="p-5 rounded-[18px] bg-white border border-slate-200 shadow-sm flex items-center justify-between">
          <div>
            <p className="text-xs font-semibold text-slate-400 uppercase tracking-wider">Pesan Dibaca</p>
            <h3 className="text-2xl font-bold text-emerald-600 mt-1">{isLoading ? "..." : readCount}</h3>
          </div>
          <div className="w-10 h-10 rounded-xl bg-emerald-50 flex items-center justify-center text-emerald-600">
            <CheckCircle className="w-5 h-5" />
          </div>
        </div>
      </div>

      {/* Main Workspace Card */}
      <div className="bg-white border border-slate-200 rounded-[18px] shadow-sm overflow-hidden flex flex-col md:flex-row h-[calc(100vh-250px)] min-h-[480px]">
        
        {/* Left Side: Inbox List */}
        <div className="w-full md:w-[360px] lg:w-[400px] border-r border-slate-100 flex flex-col h-full bg-slate-50/50">
          
          {/* List Toolbar */}
          <div className="p-4 bg-white border-b border-slate-100 space-y-3 shrink-0">
            <div className="relative">
              <Search className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
              <Input
                placeholder="Cari pengirim, email, pesan..."
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                className="pl-9 h-9 rounded-xl border-slate-200 text-xs shadow-none focus-visible:ring-primary/20"
              />
            </div>
            
            {/* Filter Tabs */}
            <div className="flex gap-1 bg-slate-100 p-0.5 rounded-lg text-xs">
              <button
                onClick={() => setStatusFilter("all")}
                className={`flex-1 py-1 px-2 rounded-md font-medium transition-colors ${statusFilter === "all" ? "bg-white text-slate-800 shadow-sm" : "text-slate-500 hover:text-slate-800"}`}
              >
                Semua
              </button>
              <button
                onClick={() => setStatusFilter("unread")}
                className={`flex-1 py-1 px-2 rounded-md font-medium transition-colors ${statusFilter === "unread" ? "bg-white text-slate-800 shadow-sm" : "text-slate-500 hover:text-slate-800"} flex items-center justify-center gap-1`}
              >
                Belum Dibaca
                {unreadCount > 0 && (
                  <span className="w-1.5 h-1.5 rounded-full bg-amber-500 block shrink-0" />
                )}
              </button>
              <button
                onClick={() => setStatusFilter("read")}
                className={`flex-1 py-1 px-2 rounded-md font-medium transition-colors ${statusFilter === "read" ? "bg-white text-slate-800 shadow-sm" : "text-slate-500 hover:text-slate-800"}`}
              >
                Dibaca
              </button>
            </div>
          </div>

          {/* Messages Scroll Area */}
          <div className="flex-1 overflow-y-auto divide-y divide-slate-100">
            {isLoading ? (
              <div className="p-8 text-center text-xs text-slate-400 space-y-2">
                <span className="animate-spin inline-block w-4 h-4 border-2 border-slate-200 border-t-primary rounded-full" />
                <p>Memuat pesan masuk...</p>
              </div>
            ) : filteredMessages.length > 0 ? (
              filteredMessages.map((msg) => {
                const isSelected = selectedMessage?.id === msg.id
                return (
                  <button
                    key={msg.id}
                    onClick={() => handleSelectMessage(msg)}
                    className={`w-full text-left p-4 transition-colors flex gap-3 relative ${isSelected ? "bg-white border-l-2 border-primary" : "hover:bg-white bg-transparent"}`}
                  >
                    {/* Unread Indicator Dot */}
                    {!msg.is_read && (
                      <span className="absolute top-4 right-4 w-2.5 h-2.5 rounded-full bg-amber-500 ring-2 ring-white" />
                    )}
                    
                    <div className="flex-1 min-w-0">
                      <div className="flex justify-between items-center mb-1 pr-4">
                        <h4 className="font-semibold text-xs text-slate-800 truncate">{msg.name}</h4>
                        <span className="text-[10px] text-slate-400 shrink-0 font-normal">
                          {new Date(msg.created_at).toLocaleDateString("id-ID", { day: "numeric", month: "short" })}
                        </span>
                      </div>
                      <p className="text-[11px] text-slate-400 truncate mb-1.5 font-normal">
                        {msg.email || msg.phone || "Tanpa Kontak"}
                      </p>
                      <p className="text-[11px] text-slate-600 line-clamp-2 leading-relaxed font-normal">
                        {msg.message}
                      </p>
                    </div>
                  </button>
                )
              })
            ) : (
              <div className="p-8 text-center text-xs text-slate-400">
                Tidak ada pesan masuk.
              </div>
            )}
          </div>
        </div>

        {/* Right Side: Message Details view */}
        <div className="flex-1 flex flex-col h-full bg-white">
          {selectedMessage ? (
            <div className="flex flex-col h-full">
              {/* Detail Toolbar */}
              <div className="p-4 border-b border-slate-100 flex items-center justify-between shrink-0">
                <div className="flex items-center gap-2">
                  <Button
                    variant="ghost"
                    size="sm"
                    onClick={() => handleToggleRead(selectedMessage)}
                    className="h-8 text-slate-600 hover:text-slate-800 text-xs px-2.5 rounded-lg flex items-center gap-1.5 border border-slate-200"
                  >
                    {selectedMessage.is_read ? (
                      <>
                        <EyeOff className="w-3.5 h-3.5" />
                        <span>Tandai Belum Dibaca</span>
                      </>
                    ) : (
                      <>
                        <Eye className="w-3.5 h-3.5" />
                        <span>Tandai Dibaca</span>
                      </>
                    )}
                  </Button>
                </div>
                <Button
                  variant="ghost"
                  size="sm"
                  onClick={() => handleDeleteMessage(selectedMessage.id)}
                  className="h-8 text-rose-600 hover:bg-rose-50 hover:text-rose-700 text-xs px-2.5 rounded-lg flex items-center gap-1.5 border border-rose-100"
                >
                  <Trash2 className="w-3.5 h-3.5" />
                  <span>Hapus Pesan</span>
                </Button>
              </div>

              {/* Message Content Scroll Area */}
              <div className="flex-1 p-6 md:p-8 overflow-y-auto space-y-6">
                
                {/* Sender Card */}
                <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 border-b border-slate-100 pb-5">
                  <div>
                    <h2 className="text-lg font-bold text-slate-800">{selectedMessage.name}</h2>
                    <div className="flex flex-wrap items-center gap-4 mt-2 text-xs text-slate-500 font-normal">
                      {selectedMessage.email && (
                        <a href={`mailto:${selectedMessage.email}`} className="flex items-center gap-1.5 hover:text-primary">
                          <Mail className="w-3.5 h-3.5 text-slate-400" />
                          <span>{selectedMessage.email}</span>
                        </a>
                      )}
                      {selectedMessage.phone && (
                        <a href={`tel:${selectedMessage.phone}`} className="flex items-center gap-1.5 hover:text-primary">
                          <Phone className="w-3.5 h-3.5 text-slate-400" />
                          <span>{selectedMessage.phone}</span>
                        </a>
                      )}
                    </div>
                  </div>
                  <div className="flex items-center gap-1.5 text-xs text-slate-400 shrink-0 font-normal bg-slate-50 py-1.5 px-3 rounded-xl border border-slate-100">
                    <Calendar className="w-3.5 h-3.5" />
                    <span>{formatDate(selectedMessage.created_at)}</span>
                  </div>
                </div>

                {/* Message Body */}
                <div className="space-y-3">
                  <h4 className="text-xs font-semibold text-slate-400 uppercase tracking-wider">Isi Pesan</h4>
                  <div className="p-5 rounded-[18px] bg-slate-50 border border-slate-100 text-sm text-slate-700 leading-relaxed font-normal whitespace-pre-wrap">
                    {selectedMessage.message}
                  </div>
                </div>

                {/* Quick Reply Form / CTA Actions */}
                <div className="pt-6 space-y-3">
                  <h4 className="text-xs font-semibold text-slate-400 uppercase tracking-wider">Balas Cepat</h4>
                  <div className="flex flex-wrap gap-3">
                    {selectedMessage.phone && (
                      <a
                        href={generateWhatsAppLink(
                          selectedMessage.phone,
                          `Halo ${selectedMessage.name}, terima kasih telah menghubungi Aura Premium House. Menanggapi pesan Kakak mengenai: "${selectedMessage.message.substring(0, 60)}..."`
                        )}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="inline-flex items-center justify-center text-xs font-medium h-9 px-4 bg-emerald-600 hover:bg-emerald-600/95 text-white rounded-pill transition-transform active:scale-95 text-center gap-1.5 shadow-sm shadow-emerald-600/10 cursor-pointer"
                      >
                        <MessageSquare className="w-4 h-4" />
                        <span>Balas via WhatsApp</span>
                      </a>
                    )}
                    {selectedMessage.email && (
                      <a
                        href={`mailto:${selectedMessage.email}?subject=Tanggapan Aura Premium House&body=Halo ${selectedMessage.name},%0D%0A%0D%0ATerima kasih telah menghubungi kami.%0D%0A%0D%0AMenanggapi pesan Anda:%0D%0A"${selectedMessage.message}"%0D%0A%0D%0A`}
                        className="inline-flex items-center justify-center text-xs font-medium h-9 px-4 bg-primary hover:bg-primary/95 text-white rounded-pill transition-transform active:scale-95 text-center gap-1.5 cursor-pointer"
                      >
                        <Mail className="w-4 h-4" />
                        <span>Balas via Email</span>
                      </a>
                    )}
                  </div>
                </div>
              </div>
            </div>
          ) : (
            <div className="flex-1 flex flex-col items-center justify-center text-center p-8">
              <Mail className="w-12 h-12 text-slate-300 mb-3" />
              <h3 className="text-sm font-semibold text-slate-800">Pilih Pesan Masuk</h3>
              <p className="text-xs text-slate-400 max-w-[280px] mt-1 font-normal leading-relaxed">
                Pilih salah satu pesan dari daftar sebelah kiri untuk membaca dan membalas pesan.
              </p>
            </div>
          )}
        </div>
      </div>
    </div>
  )
}
