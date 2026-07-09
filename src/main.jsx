import React, { useEffect, useMemo, useState } from 'react';
import { createRoot } from 'react-dom/client';
import {
  AlertTriangle,
  BarChart3,
  Bot,
  CheckCircle2,
  Clock3,
  RefreshCw,
  Send,
  ShieldAlert,
  Ticket,
  UserRoundPlus,
} from 'lucide-react';
import './styles.css';

const API_BASE = 'http://localhost:8080/api';

const sampleTickets = [
  {
    ticketId: 101,
    customerName: 'Aarav Sharma',
    customerEmail: 'aarav@example.com',
    description: 'My payment failed but the amount was deducted.',
    category: 'Payment Issue',
    priority: 'HIGH',
    sentiment: 'NEGATIVE',
    status: 'ESCALATED',
    assignedTeam: 'Billing Team',
    escalated: true,
    slaDueDate: new Date(Date.now() + 2 * 60 * 60 * 1000).toISOString(),
  },
  {
    ticketId: 102,
    customerName: 'Maya Iyer',
    customerEmail: 'maya@example.com',
    description: 'Internet not working since morning.',
    category: 'Network',
    priority: 'MEDIUM',
    sentiment: 'NEUTRAL',
    status: 'OPEN',
    assignedTeam: 'Network Operations',
    escalated: false,
    slaDueDate: new Date(Date.now() + 8 * 60 * 60 * 1000).toISOString(),
  },
  {
    ticketId: 103,
    customerName: 'Dev Patel',
    customerEmail: 'dev@example.com',
    description: 'How do I reset my password?',
    category: 'Account Access',
    priority: 'MEDIUM',
    sentiment: 'NEUTRAL',
    status: 'IN_PROGRESS',
    assignedTeam: 'Identity Support',
    escalated: false,
    slaDueDate: new Date(Date.now() + 18 * 60 * 60 * 1000).toISOString(),
  },
];

function App() {
  const [tickets, setTickets] = useState(sampleTickets);
  const [analytics, setAnalytics] = useState(buildAnalytics(sampleTickets));
  const [loading, setLoading] = useState(false);
  const [notice, setNotice] = useState('Demo data shown until the backend is running.');
  const [ticketForm, setTicketForm] = useState({
    customerName: '',
    customerEmail: '',
    description: '',
  });
  const [chatQuestion, setChatQuestion] = useState('How to reset password?');
  const [chatAnswer, setChatAnswer] = useState('Open the login page, select Forgot Password, enter your registered email, verify the OTP, and create a new password.');

  useEffect(() => {
    refreshDashboard();
  }, []);

  const highRiskCount = useMemo(
    () => tickets.filter((ticket) => ticket.priority === 'HIGH' || ticket.escalated).length,
    [tickets],
  );

  async function refreshDashboard() {
    setLoading(true);
    try {
      const [ticketResponse, analyticsResponse] = await Promise.all([
        fetch(`${API_BASE}/tickets`),
        fetch(`${API_BASE}/analytics/summary`),
      ]);

      if (!ticketResponse.ok || !analyticsResponse.ok) {
        throw new Error('Backend unavailable');
      }

      const nextTickets = await ticketResponse.json();
      const nextAnalytics = await analyticsResponse.json();
      setTickets(nextTickets);
      setAnalytics(nextAnalytics);
      setNotice('Connected to Spring Boot API.');
    } catch (error) {
      setTickets(sampleTickets);
      setAnalytics(buildAnalytics(sampleTickets));
      setNotice('Backend is not reachable. Showing demo data.');
    } finally {
      setLoading(false);
    }
  }

  async function createTicket(event) {
    event.preventDefault();
    if (!ticketForm.customerName || !ticketForm.customerEmail || !ticketForm.description) {
      setNotice('Please fill customer name, email, and issue description.');
      return;
    }

    setLoading(true);
    try {
      const response = await fetch(`${API_BASE}/tickets`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(ticketForm),
      });

      if (!response.ok) {
        throw new Error('Ticket creation failed');
      }

      const created = await response.json();
      const nextTickets = [created, ...tickets];
      setTickets(nextTickets);
      setAnalytics(buildAnalytics(nextTickets));
      setTicketForm({ customerName: '', customerEmail: '', description: '' });
      setNotice(`Ticket ${created.ticketId} routed to ${created.assignedTeam}.`);
    } catch (error) {
      const created = createDemoTicket(ticketForm);
      const nextTickets = [created, ...tickets];
      setTickets(nextTickets);
      setAnalytics(buildAnalytics(nextTickets));
      setTicketForm({ customerName: '', customerEmail: '', description: '' });
      setNotice('Backend is offline. Created a demo ticket locally.');
    } finally {
      setLoading(false);
    }
  }

  async function updateStatus(ticketId, status) {
    try {
      const response = await fetch(`${API_BASE}/tickets/${ticketId}/status`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ status }),
      });
      if (!response.ok) {
        throw new Error('Status update failed');
      }
      const updated = await response.json();
      const nextTickets = tickets.map((ticket) => (ticket.ticketId === ticketId ? updated : ticket));
      setTickets(nextTickets);
      setAnalytics(buildAnalytics(nextTickets));
    } catch (error) {
      const nextTickets = tickets.map((ticket) => (ticket.ticketId === ticketId ? { ...ticket, status } : ticket));
      setTickets(nextTickets);
      setAnalytics(buildAnalytics(nextTickets));
    }
  }

  async function askAssistant(event) {
    event.preventDefault();
    try {
      const response = await fetch('http://localhost:8000/chat', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ question: chatQuestion }),
      });
      if (!response.ok) {
        throw new Error('Assistant offline');
      }
      const payload = await response.json();
      setChatAnswer(payload.answer);
    } catch (error) {
      setChatAnswer('Open the login page, select Forgot Password, verify the OTP, and create a new password.');
    }
  }

  return (
    <main className="app-shell">
      <header className="topbar">
        <div>
          <p className="eyebrow">Enterprise Support Operations</p>
          <h1>AI Ticket Management</h1>
        </div>
        <button className="icon-button" onClick={refreshDashboard} title="Refresh dashboard">
          <RefreshCw size={18} />
          <span>{loading ? 'Syncing' : 'Refresh'}</span>
        </button>
      </header>

      <section className="status-strip">
        <Metric icon={<Ticket />} label="Total tickets" value={analytics.totalTickets ?? tickets.length} />
        <Metric icon={<ShieldAlert />} label="Escalated" value={analytics.escalatedTickets ?? 0} tone="danger" />
        <Metric icon={<Clock3 />} label="SLA breached" value={analytics.slaBreachedTickets ?? 0} tone="warning" />
        <Metric icon={<AlertTriangle />} label="High risk" value={highRiskCount} tone="danger" />
      </section>

      <p className="notice">{notice}</p>

      <section className="workspace-grid">
        <form className="panel ticket-form" onSubmit={createTicket}>
          <div className="panel-title">
            <UserRoundPlus size={18} />
            <h2>Create Ticket</h2>
          </div>
          <label>
            Customer name
            <input
              value={ticketForm.customerName}
              onChange={(event) => setTicketForm({ ...ticketForm, customerName: event.target.value })}
              placeholder="Customer name"
            />
          </label>
          <label>
            Customer email
            <input
              value={ticketForm.customerEmail}
              onChange={(event) => setTicketForm({ ...ticketForm, customerEmail: event.target.value })}
              placeholder="customer@example.com"
            />
          </label>
          <label>
            Complaint
            <textarea
              value={ticketForm.description}
              onChange={(event) => setTicketForm({ ...ticketForm, description: event.target.value })}
              placeholder="My payment failed"
              rows="6"
            />
          </label>
          <button className="primary-button" type="submit">
            <Send size={17} />
            <span>Create and classify</span>
          </button>
        </form>

        <section className="panel">
          <div className="panel-title">
            <BarChart3 size={18} />
            <h2>Analytics</h2>
          </div>
          <Chart title="Status" data={analytics.byStatus} />
          <Chart title="Priority" data={analytics.byPriority} />
          <Chart title="Sentiment" data={analytics.bySentiment} />
        </section>

        <section className="panel assistant-panel">
          <div className="panel-title">
            <Bot size={18} />
            <h2>AI Chat Assistant</h2>
          </div>
          <form onSubmit={askAssistant} className="chat-form">
            <input value={chatQuestion} onChange={(event) => setChatQuestion(event.target.value)} />
            <button className="icon-only" title="Ask assistant">
              <Send size={18} />
            </button>
          </form>
          <div className="assistant-answer">{chatAnswer}</div>
        </section>
      </section>

      <section className="ticket-table-wrap">
        <div className="section-title">
          <h2>Support Queue</h2>
          <span>{tickets.length} active records</span>
        </div>
        <div className="ticket-table">
          <div className="table-row table-head">
            <span>Ticket</span>
            <span>Category</span>
            <span>Priority</span>
            <span>Sentiment</span>
            <span>SLA</span>
            <span>Status</span>
          </div>
          {tickets.map((ticket) => (
            <div className="table-row" key={ticket.ticketId}>
              <div>
                <strong>#{ticket.ticketId} {ticket.customerName}</strong>
                <p>{ticket.description}</p>
                <small>{ticket.assignedTeam}</small>
              </div>
              <span>{ticket.category}</span>
              <Badge tone={ticket.priority === 'HIGH' ? 'danger' : ticket.priority === 'MEDIUM' ? 'warning' : 'calm'}>
                {ticket.priority}
              </Badge>
              <Badge tone={ticket.sentiment === 'NEGATIVE' ? 'danger' : ticket.sentiment === 'POSITIVE' ? 'good' : 'calm'}>
                {ticket.sentiment}
              </Badge>
              <span>{formatDue(ticket.slaDueDate)}</span>
              <select value={ticket.status} onChange={(event) => updateStatus(ticket.ticketId, event.target.value)}>
                <option>OPEN</option>
                <option>IN_PROGRESS</option>
                <option>RESOLVED</option>
                <option>CLOSED</option>
                <option>ESCALATED</option>
              </select>
            </div>
          ))}
        </div>
      </section>
    </main>
  );
}

function Metric({ icon, label, value, tone = 'calm' }) {
  return (
    <div className={`metric ${tone}`}>
      <div className="metric-icon">{icon}</div>
      <span>{label}</span>
      <strong>{value}</strong>
    </div>
  );
}

function Chart({ title, data = {} }) {
  const entries = Object.entries(data);
  const max = Math.max(...entries.map(([, value]) => value), 1);

  return (
    <div className="chart-block">
      <h3>{title}</h3>
      {entries.length === 0 ? (
        <p className="empty">No data</p>
      ) : (
        entries.map(([label, value]) => (
          <div className="bar-row" key={label}>
            <span>{label}</span>
            <div className="bar-track">
              <div className="bar-fill" style={{ width: `${(value / max) * 100}%` }} />
            </div>
            <strong>{value}</strong>
          </div>
        ))
      )}
    </div>
  );
}

function Badge({ tone, children }) {
  return <span className={`badge ${tone}`}>{children}</span>;
}

function buildAnalytics(records) {
  return {
    totalTickets: records.length,
    escalatedTickets: records.filter((ticket) => ticket.escalated).length,
    slaBreachedTickets: records.filter((ticket) => new Date(ticket.slaDueDate) < new Date()).length,
    byStatus: group(records, 'status'),
    byPriority: group(records, 'priority'),
    byCategory: group(records, 'category'),
    bySentiment: group(records, 'sentiment'),
  };
}

function group(records, key) {
  return records.reduce((acc, record) => {
    acc[record[key]] = (acc[record[key]] ?? 0) + 1;
    return acc;
  }, {});
}

function createDemoTicket(form) {
  const text = form.description.toLowerCase();
  const isPayment = text.includes('payment') || text.includes('refund') || text.includes('failed');
  const isNetwork = text.includes('internet') || text.includes('network') || text.includes('wifi');
  const category = isPayment ? 'Payment Issue' : isNetwork ? 'Network' : 'General';
  const priority = isPayment ? 'HIGH' : isNetwork ? 'MEDIUM' : 'LOW';

  return {
    ticketId: Date.now(),
    customerName: form.customerName,
    customerEmail: form.customerEmail,
    description: form.description,
    category,
    priority,
    sentiment: priority === 'HIGH' ? 'NEGATIVE' : 'NEUTRAL',
    status: priority === 'HIGH' ? 'ESCALATED' : 'OPEN',
    assignedTeam: isPayment ? 'Billing Team' : isNetwork ? 'Network Operations' : 'General Support',
    escalated: priority === 'HIGH',
    slaDueDate: new Date(Date.now() + (priority === 'HIGH' ? 4 : 24) * 60 * 60 * 1000).toISOString(),
  };
}

function formatDue(value) {
  if (!value) {
    return 'Not set';
  }
  return new Intl.DateTimeFormat('en', {
    month: 'short',
    day: '2-digit',
    hour: '2-digit',
    minute: '2-digit',
  }).format(new Date(value));
}

createRoot(document.getElementById('root')).render(<App />);
