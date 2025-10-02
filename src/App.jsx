import { useEffect , useState } from 'react'
import reactLogo from './assets/react.svg'
import viteLogo from '/vite.svg'
import './App.css'

function App() {

//1. send mobile number to get UUID (get or create profile)
//2. use UUid to list connectors from db (both orgs required and user connected)
//3. when user chooses to connect (clickes on connect)  send UUID and get  composio auth URL
//4. turn connector animation to loading also start polling db for connector status 
//5. if user complets auth then stop polling and turn animation to done


const [status, setStatus] = useState("pending"); // "pending" | "ACTIVE" | "failed"
  const [connectedAccountId, setConnectedAccountId] = useState(null);
  const [UserUUID, setUserUUID] = useState("f40efd7e-a5de-4114-932e-accdc2b9c11f");
  const [emailsText, setEmailsText] = useState("");
     
  async function pollStatus(userUuid, connectedAccountId) {
  const POLL_INTERVAL = 20_000; // 20s
  const MAX_DURATION = 120_000; // 2min
  const MAX_ATTEMPTS = MAX_DURATION / POLL_INTERVAL;

  return new Promise((resolve) => {
    let attempts = 0;

    const intervalId = setInterval(async () => {
      attempts++;
      console.log(`Polling attempt ${attempts}...`);

      try {
        const res = await fetch("http://localhost:3000/connectedAccount/status", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ userUuid, connectedAccountId }),
        });
        const data = await res.json();
        console.log("Response:", data);

        // ---- STOP HERE ----
        // CONDITION: success === true && status === "ACTIVE"
        if (data.success === true && data.exists === true && data.status === "ACTIVE") {
          console.log("✅ ACTIVE status reached, stopping poll.");
          clearInterval(intervalId);
          resolve(true); // return true here
          return;
        }
        // -------------------
      } catch (err) {
        console.error("Polling error:", err);
      }

      if (attempts >= MAX_ATTEMPTS) {
        console.log("⏱️ Timeout reached (2 minutes), stopping poll.");
        clearInterval(intervalId);
        resolve(false); // return false if timed out
      }
    }, POLL_INTERVAL);
  });
}


async function fetchEmails(connectedAccountId) {
  try {
    const res = await fetch("http://localhost:3000/gmail/fetchemails", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ connectedAccountId }),
    });

    const data = await res.json();
    if (!data?.success) {
      console.error("Server error:", data?.error || "unknown");
      return [];
    }
    // data.messages is whatever your server returned (raw Gmail payloads)
    return Array.isArray(data.messages) ? data.messages : [];
  } catch (err) {
    console.error("Network/parse error:", err);
    return [];
  }
}






  
async function resolveUser({ email, phoneNumber }) {
  try {
    const response = await fetch("http://localhost:3000/users/resolve", {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
      },
      body: JSON.stringify({ email, phoneNumber }),
    });

    if (!response.ok) {
      const err = await response.json();
      throw new Error(err.error || "Request failed");
    }

    const data = await response.json();
    console.log("User response:", data);
    return data;
  } catch (error) {
    console.error("Error resolving user:", error);
    throw error;
  }
}

//resolveUser({ phoneNumber: "+919876543210" })
 
//response is url and connectionRequestId
    async function sendUUIDandgetcomposioAuthLink(uuidValue) {
    try {
      const OAUTH_POPUP_FEATURES = "width=520,height=720,menubar=no,toolbar=no,location=no,resizable=yes,scrollbars=yes";

      console.log("Sending data to server...");
      const res = await fetch("http://localhost:3000/api/connectGmail", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({ uuidVal: uuidValue }),
      });

      

      const data = await res.json();


      console.log("Response from server:", data.url);
      console.log("Response from server:", data.connectionRequestId);

       
      
       
      if (data.url) {
      // redirect to the returned URL
      const popup = window.open(data.url, "oauth_gmail", OAUTH_POPUP_FEATURES);
  if (!popup) throw new Error("Popup blocked by the browser");

   const resultofstatus = await pollStatus(uuidValue, data.connectionRequestId);
      if(resultofstatus)
      {
        setStatus("ACTIVE");
        setConnectedAccountId(data.connectionRequestId)
      }

    }
   

    } catch (err) {
      console.error("Error:", err);
    }
  };




  const handleFetchemails = async () => {
    const messages = await fetchEmails(connectedAccountId);
    console.log("Fetched messages:", messages);

    // Format for console preview
    const formatPreview = (m) => {
      const headers = m?.payload?.headers || [];
      const h = (k) =>
        headers.find((x) => x?.name?.toLowerCase() === k.toLowerCase())?.value || "";
      return {
        id: m?.id,
        subject: h("subject") || "(no subject)",
        from: h("from") || "(unknown)",
        date: h("date") || "",
        snippet: (m?.snippet || "").slice(0, 160),
      };
    };
    const preview = messages.slice(0, 5).map(formatPreview);
    console.table(preview);

    // Build non-editable textarea content (first 20 emails for readability)
    const toText = (m, idx) => {
      const headers = m?.payload?.headers || [];
      const h = (k) =>
        headers.find((x) => x?.name?.toLowerCase() === k.toLowerCase())?.value || "";
      const id = m?.id || "unknown";
      const subject = h("subject") || "(no subject)";
      const from = h("from") || "(unknown)";
      const date = h("date") || "";
      const snippet = (m?.snippet || "").toString().trim();
      return [
        `#${idx + 1}`,
        `ID: ${id}`,
        `Subject: ${subject}`,
        `From: ${from}`,
        `Date: ${date}`,
        `Snippet: ${snippet}`
      ].join("\n");
    };
    const textBlock = (messages || []).slice(0, 20).map(toText).join("\n\n---\n\n");
    setEmailsText(textBlock || "No emails fetched.");
  };


  return (
    <>
       <div>
      <h1>Composio Connection Status</h1>
      <p>Status: {status}</p>
      {connectedAccountId && <p>Connected Account ID: {connectedAccountId}</p>}
    </div>

      <button onClick={() => { sendUUIDandgetcomposioAuthLink("f40efd7e-a5de-4114-932e-accdc2b9c11f")  }} >connect gmail</button>
       <div>
        <br></br>
       </div>
      <button onClick={() => { handleFetchemails()  }} >Fetch Emails</button> 
      <div style={{
        marginTop: "12px",
        maxWidth: "960px"
      }}>
        <label style={{
          display: "block",
          marginBottom: "6px",
          fontSize: "14px",
          color: "#555",
          fontFamily: "ui-sans-serif, system-ui, -apple-system, Segoe UI, Roboto, Helvetica, Arial"
        }}>
          Fetched Emails (read-only)
        </label>
        <textarea
          readOnly
          value={emailsText}
          placeholder="No emails fetched yet."
          rows={16}
          style={{
            width: "100%",
            resize: "vertical",
            background: "#0f172a",
            color: "#e2e8f0",
            border: "1px solid #1f2937",
            borderRadius: "10px",
            padding: "14px 16px",
            lineHeight: "1.5",
            fontSize: "13px",
            fontFamily: "ui-monospace, SFMono-Regular, Menlo, Monaco, Consolas, Liberation Mono, monospace",
            boxShadow: "0 4px 18px rgba(2, 6, 23, 0.25)"
          }}
        />
      </div>
    </>
  )
}

export default App
