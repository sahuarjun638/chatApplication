// import React, { useState, useEffect, useContext, useRef } from 'react'
// import { UserContext } from '../context/user.context'
// import { useNavigate, useLocation } from 'react-router-dom'
// import axios from '../config/axios'
// import { initializeSocket, receiveMessage, sendMessage } from '../config/socket'
// import Markdown from 'markdown-to-jsx'
// import hljs from 'highlight.js';
// import { getWebContainer } from '../config/webcontainer'

// function SyntaxHighlightedCode(props) {
//     const ref = useRef(null)

//     React.useEffect(() => {
//         if (ref.current && props.className?.includes('lang-') && window.hljs) {
//             window.hljs.highlightElement(ref.current)

//             // hljs won't reprocess the element unless this attribute is removed
//             ref.current.removeAttribute('data-highlighted')
//         }
//     }, [ props.className, props.children ])

//     return <code {...props} ref={ref} />
// }

// const Project = () => {

//     const location = useLocation()

//     const [ isSidePanelOpen, setIsSidePanelOpen ] = useState(false)
//     const [ isModalOpen, setIsModalOpen ] = useState(false)
//     const [ selectedUserId, setSelectedUserId ] = useState(new Set()) // Initialized as Set
//     const [ project, setProject ] = useState(location.state.project)
//     const [ message, setMessage ] = useState('')
//     const { user } = useContext(UserContext)
//     const messageBox = React.createRef()

//     const [ users, setUsers ] = useState([])
//     const [ messages, setMessages ] = useState([]) // New state variable for messages
//     const [ fileTree, setFileTree ] = useState({})

//     const [ currentFile, setCurrentFile ] = useState(null)
//     const [ openFiles, setOpenFiles ] = useState([])

//     const [ webContainer, setWebContainer ] = useState(null)
//     const [ iframeUrl, setIframeUrl ] = useState(null)

//     const [ runProcess, setRunProcess ] = useState(null)

//     const handleUserClick = (id) => {
//         setSelectedUserId(prevSelectedUserId => {
//             const newSelectedUserId = new Set(prevSelectedUserId);
//             if (newSelectedUserId.has(id)) {
//                 newSelectedUserId.delete(id);
//             } else {
//                 newSelectedUserId.add(id);
//             }

//             return newSelectedUserId;
//         });

//     }

//     function addCollaborators() {

//         axios.put("/projects/add-user", {
//             projectId: location.state.project._id,
//             users: Array.from(selectedUserId)
//         }).then(res => {
//             console.log(res.data)
//             setIsModalOpen(false)

//         }).catch(err => {
//             console.log(err)
//         })

//     }

//     const send = () => {

//         sendMessage('project-message', {
//             message,
//             sender: user
//         })
//         setMessages(prevMessages => [ ...prevMessages, { sender: user, message } ]) // Update messages state
//         setMessage("")

//     }

//     function WriteAiMessage(message) {

//         const messageObject = JSON.parse(message)

//         return (
//             <div
//                 className='overflow-auto bg-slate-950 text-white rounded-sm p-2'
//             >
//                 <Markdown
//                     children={messageObject.text}
//                     options={{
//                         overrides: {
//                             code: SyntaxHighlightedCode,
//                         },
//                     }}
//                 />
//             </div>)
//     }

//     useEffect(() => {

//         initializeSocket(project._id)

//         if (!webContainer) {
//             getWebContainer().then(container => {
//                 setWebContainer(container)
//                 console.log("container started")
//             })
//         }

//         receiveMessage('project-message', data => {

//             console.log(data)

//             if (data.sender._id == 'ai') {

//                 const message = JSON.parse(data.message)

//                 console.log(message)

//                 webContainer?.mount(message.fileTree)

//                 if (message.fileTree) {
//                     setFileTree(message.fileTree || {})
//                 }
//                 setMessages(prevMessages => [ ...prevMessages, data ]) // Update messages state
//             } else {

//                 setMessages(prevMessages => [ ...prevMessages, data ]) // Update messages state
//             }
//         })

//         axios.get(`/projects/get-project/${location.state.project._id}`).then(res => {

//             console.log(res.data.project)

//             setProject(res.data.project)
//             setFileTree(res.data.project.fileTree || {})
//         })

//         axios.get('/users/all').then(res => {

//             setUsers(res.data.users)

//         }).catch(err => {

//             console.log(err)

//         })

//     }, [])

//     function saveFileTree(ft) {
//         axios.put('/projects/update-file-tree', {
//             projectId: project._id,
//             fileTree: ft
//         }).then(res => {
//             console.log(res.data)
//         }).catch(err => {
//             console.log(err)
//         })
//     }

//     // Removed appendIncomingMessage and appendOutgoingMessage functions

//     function scrollToBottom() {
//         messageBox.current.scrollTop = messageBox.current.scrollHeight
//     }

//     return (
//         <main className='h-screen w-screen flex'>
//             <section className="left relative flex flex-col h-screen min-w-96 bg-slate-300">
//                 <header className='flex justify-between items-center p-2 px-4 w-full bg-slate-100 absolute z-10 top-0'>
//                     <button className='flex gap-2' onClick={() => setIsModalOpen(true)}>
//                         <i className="ri-add-fill mr-1"></i>
//                         <p>Add collaborator</p>
//                     </button>
//                     <button onClick={() => setIsSidePanelOpen(!isSidePanelOpen)} className='p-2'>
//                         <i className="ri-group-fill"></i>
//                     </button>
//                 </header>
//                 <div className="conversation-area pt-14 pb-10 flex-grow flex flex-col h-full relative">

//                     <div
//                         ref={messageBox}
//                         className="message-box p-1 flex-grow flex flex-col gap-1 overflow-auto max-h-full scrollbar-hide">
//                         {messages.map((msg, index) => (
//                             <div key={index} className={`${msg.sender._id === 'ai' ? 'max-w-80' : 'max-w-52'} ${msg.sender._id == user._id.toString() && 'ml-auto'}  message flex flex-col p-2 bg-slate-50 w-fit rounded-md`}>
//                                 <small className='opacity-65 text-xs'>{msg.sender.email}</small>
//                                 <div className='text-sm'>
//                                     {msg.sender._id === 'ai' ?
//                                         WriteAiMessage(msg.message)
//                                         : <p>{msg.message}</p>}
//                                 </div>
//                             </div>
//                         ))}
//                     </div>

//                     <div className="inputField w-full flex absolute bottom-0">
//                         <input
//                             value={message}
//                             onChange={(e) => setMessage(e.target.value)}
//                             className='p-2 px-4 border-none outline-none flex-grow' type="text" placeholder='Enter message' />
//                         <button
//                             onClick={send}
//                             className='px-5 bg-slate-950 text-white'><i className="ri-send-plane-fill"></i></button>
//                     </div>
//                 </div>
//                 <div className={`sidePanel w-full h-full flex flex-col gap-2 bg-slate-50 absolute transition-all ${isSidePanelOpen ? 'translate-x-0' : '-translate-x-full'} top-0`}>
//                     <header className='flex justify-between items-center px-4 p-2 bg-slate-200'>

//                         <h1
//                             className='font-semibold text-lg'
//                         >Collaborators</h1>

//                         <button onClick={() => setIsSidePanelOpen(!isSidePanelOpen)} className='p-2'>
//                             <i className="ri-close-fill"></i>
//                         </button>
//                     </header>
//                     <div className="users flex flex-col gap-2">

//                         {project.users && project.users.map(user => {

//                             return (
//                                 <div className="user cursor-pointer hover:bg-slate-200 p-2 flex gap-2 items-center">
//                                     <div className='aspect-square rounded-full w-fit h-fit flex items-center justify-center p-5 text-white bg-slate-600'>
//                                         <i className="ri-user-fill absolute"></i>
//                                     </div>
//                                     <h1 className='font-semibold text-lg'>{user.email}</h1>
//                                 </div>
//                             )

//                         })}
//                     </div>
//                 </div>
//             </section>

//             <section className="right  bg-red-50 flex-grow h-full flex">

//                 <div className="explorer h-full max-w-64 min-w-52 bg-slate-200">
//                     <div className="file-tree w-full">
//                         {
//                             Object.keys(fileTree).map((file, index) => (
//                                 <button
//                                     key={index}
//                                     onClick={() => {
//                                         setCurrentFile(file)
//                                         setOpenFiles([ ...new Set([ ...openFiles, file ]) ])
//                                     }}
//                                     className="tree-element cursor-pointer p-2 px-4 flex items-center gap-2 bg-slate-300 w-full">
//                                     <p
//                                         className='font-semibold text-lg'
//                                     >{file}</p>
//                                 </button>))

//                         }
//                     </div>

//                 </div>

//                 <div className="code-editor flex flex-col flex-grow h-full shrink">

//                     <div className="top flex justify-between w-full">

//                         <div className="files flex">
//                             {
//                                 openFiles.map((file, index) => (
//                                     <button
//                                         key={index}
//                                         onClick={() => setCurrentFile(file)}
//                                         className={`open-file cursor-pointer p-2 px-4 flex items-center w-fit gap-2 bg-slate-300 ${currentFile === file ? 'bg-slate-400' : ''}`}>
//                                         <p
//                                             className='font-semibold text-lg'
//                                         >{file}</p>
//                                     </button>
//                                 ))
//                             }
//                         </div>

//                         <div className="actions flex gap-2">
//                             <button
//                                 onClick={async () => {
//                                     await webContainer.mount(fileTree)

//                                     const installProcess = await webContainer.spawn("npm", [ "install" ])

//                                     installProcess.output.pipeTo(new WritableStream({
//                                         write(chunk) {
//                                             console.log(chunk)
//                                         }
//                                     }))

//                                     if (runProcess) {
//                                         runProcess.kill()
//                                     }

//                                     let tempRunProcess = await webContainer.spawn("npm", [ "start" ]);

//                                     tempRunProcess.output.pipeTo(new WritableStream({
//                                         write(chunk) {
//                                             console.log(chunk)
//                                         }
//                                     }))

//                                     setRunProcess(tempRunProcess)

//                                     webContainer.on('server-ready', (port, url) => {
//                                         console.log(port, url)
//                                         setIframeUrl(url)
//                                     })

//                                 }}
//                                 className='p-2 px-4 bg-slate-300 text-white'
//                             >
//                                 run
//                             </button>

//                         </div>
//                     </div>
//                     <div className="bottom flex flex-grow max-w-full shrink overflow-auto">
//                         {
//                             fileTree[ currentFile ] && (
//                                 <div className="code-editor-area h-full overflow-auto flex-grow bg-slate-50">
//                                     <pre
//                                         className="hljs h-full">
//                                         <code
//                                             className="hljs h-full outline-none"
//                                             contentEditable
//                                             suppressContentEditableWarning
//                                             onBlur={(e) => {
//                                                 const updatedContent = e.target.innerText;
//                                                 const ft = {
//                                                     ...fileTree,
//                                                     [ currentFile ]: {
//                                                         file: {
//                                                             contents: updatedContent
//                                                         }
//                                                     }
//                                                 }
//                                                 setFileTree(ft)
//                                                 saveFileTree(ft)
//                                             }}
//                                             dangerouslySetInnerHTML={{ __html: hljs.highlight('javascript', fileTree[ currentFile ].file.contents).value }}
//                                             style={{
//                                                 whiteSpace: 'pre-wrap',
//                                                 paddingBottom: '25rem',
//                                                 counterSet: 'line-numbering',
//                                             }}
//                                         />
//                                     </pre>
//                                 </div>
//                             )
//                         }
//                     </div>

//                 </div>

//                 {iframeUrl && webContainer &&
//                     (<div className="flex min-w-96 flex-col h-full">
//                         <div className="address-bar">
//                             <input type="text"
//                                 onChange={(e) => setIframeUrl(e.target.value)}
//                                 value={iframeUrl} className="w-full p-2 px-4 bg-slate-200" />
//                         </div>
//                         <iframe src={iframeUrl} className="w-full h-full"></iframe>
//                     </div>)
//                 }

//             </section>

//             {isModalOpen && (
//                 <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center">
//                     <div className="bg-white p-4 rounded-md w-96 max-w-full relative">
//                         <header className='flex justify-between items-center mb-4'>
//                             <h2 className='text-xl font-semibold'>Select User</h2>
//                             <button onClick={() => setIsModalOpen(false)} className='p-2'>
//                                 <i className="ri-close-fill"></i>
//                             </button>
//                         </header>
//                         <div className="users-list flex flex-col gap-2 mb-16 max-h-96 overflow-auto">
//                             {users.map(user => (
//                                 <div key={user.id} className={`user cursor-pointer hover:bg-slate-200 ${Array.from(selectedUserId).indexOf(user._id) != -1 ? 'bg-slate-200' : ""} p-2 flex gap-2 items-center`} onClick={() => handleUserClick(user._id)}>
//                                     <div className='aspect-square relative rounded-full w-fit h-fit flex items-center justify-center p-5 text-white bg-slate-600'>
//                                         <i className="ri-user-fill absolute"></i>
//                                     </div>
//                                     <h1 className='font-semibold text-lg'>{user.email}</h1>
//                                 </div>
//                             ))}
//                         </div>
//                         <button
//                             onClick={addCollaborators}
//                             className='absolute bottom-4 left-1/2 transform -translate-x-1/2 px-4 py-2 bg-blue-600 text-white rounded-md'>
//                             Add Collaborators
//                         </button>
//                     </div>
//                 </div>
//             )}
//         </main>
//     )
// }

// export default Project

// ...existing code...
import React, { useState, useEffect, useContext, useRef } from "react";
import { UserContext } from "../context/user.context";
import { useNavigate, useLocation } from "react-router-dom";
import axios from "../config/axios";
import {
  initializeSocket,
  receiveMessage,
  sendMessage,
} from "../config/socket";
import Markdown from "markdown-to-jsx";
import hljs from "highlight.js";
import { getWebContainer } from "../config/webcontainer";

function SyntaxHighlightedCode(props) {
  const ref = useRef(null);

  React.useEffect(() => {
    if (ref.current && props.className?.includes("lang-") && window.hljs) {
      window.hljs.highlightElement(ref.current);
      ref.current.removeAttribute("data-highlighted");
    }
  }, [props.className, props.children]);

  return <code {...props} ref={ref} />;
}

const Project = () => {
  const location = useLocation();
  // safely extract project if route state is present
  const initialProject = location?.state?.project ?? null;

  const [isSidePanelOpen, setIsSidePanelOpen] = useState(false);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [selectedUserId, setSelectedUserId] = useState([]); // selection as array of string ids
  const [project, setProject] = useState(initialProject);
  const [message, setMessage] = useState("");
  const { user } = useContext(UserContext);
  const messageBox = useRef(null); // stable ref

  const [users, setUsers] = useState([]);
  const [messages, setMessages] = useState([]); // New state variable for messages
  const [fileTree, setFileTree] = useState({});

  const [currentFile, setCurrentFile] = useState(null);
  const [openFiles, setOpenFiles] = useState([]);

  const [webContainer, setWebContainer] = useState(null);
  const [iframeUrl, setIframeUrl] = useState(null);

  const [runProcess, setRunProcess] = useState(null);

  const handleUserClick = (id) => {
    // normalize id to string for consistent membership checks
    const strId = id && (id.toString ? id.toString() : String(id));
    console.log("handleUserClick called with id:", id, "-> normalized:", strId);
    setSelectedUserId((prev) => {
      const exists = prev.includes(strId);
      if (exists) {
        const next = prev.filter((x) => x !== strId);
        console.log("Removed user, new size:", next.length);
        return next;
      } else {
        const next = [...prev, strId];
        console.log("Added user, new size:", next.length);
        return next;
      }
    });
  };

  // Debug: log whenever the selection changes
  React.useEffect(() => {
    console.log("selectedUserId changed:", selectedUserId);
  }, [selectedUserId]);

  function addCollaborators() {
    // Convert ObjectIds to strings for validation
    const projectId =
      project?._id &&
      (project._id.toString ? project._id.toString() : String(project._id));

    if (!projectId) {
      console.warn("Cannot add collaborators: missing project id");
      return;
    }

    const userIds = selectedUserId.map(
      (id) => id && (id.toString ? id.toString() : String(id)),
    );

    console.log("addCollaborators called - selectedUserId:", selectedUserId);
    console.log("userIds array after conversion:", userIds);

    if (!userIds.length) {
      console.warn(
        "No users selected - selectedUserId length:",
        selectedUserId.length,
      );
      return;
    }

    axios
      .put("/projects/add-user", {
        projectId,
        users: userIds,
      })
      .then((res) => {
        console.log("Collaborators added:", res.data);
        setIsModalOpen(false);
        setSelectedUserId([]); // clear selection
      })
      .catch((err) => {
        console.error(
          "Error adding collaborators:",
          err?.response?.data || err.message || err,
        );
      });
  }

  const send = () => {
    if (!message?.trim()) return;
    sendMessage("project-message", {
      message,
      sender: user,
    });
    setMessages((prevMessages) => [...prevMessages, { sender: user, message }]);
    setMessage("");
  };

  function WriteAiMessage(message) {
    let messageObject;
    try {
      messageObject = JSON.parse(message);
    } catch (e) {
      return <div className="text-red-500">Invalid AI response</div>;
    }

    return (
      <div className="overflow-auto bg-slate-950 text-white rounded-sm p-2">
        <Markdown
          children={messageObject.text}
          options={{ overrides: { code: SyntaxHighlightedCode } }}
        />
      </div>
    );
  }

  useEffect(() => {
    // initialize project-scoped socket/listeners only when we have a project id
    if (project?._id) {
      initializeSocket(project._id);

      receiveMessage("project-message", (data) => {
        console.log(data);

        // normalize sender id checks (both string and ObjectId)
        const senderId = data?.sender?._id ?? data?.sender?.id;

        if (senderId === "ai") {
          let parsed;
          try {
            parsed = JSON.parse(data.message);
          } catch (e) {
            console.error("Failed to parse AI message", e);
          }

          if (parsed?.fileTree) {
            // mount only when webContainer available
            if (webContainer && typeof webContainer.mount === "function") {
              webContainer
                .mount(parsed.fileTree)
                .catch((err) => console.log(err));
            }
            setFileTree(parsed.fileTree || {});
          }
          setMessages((prevMessages) => [...prevMessages, data]);
        } else {
          setMessages((prevMessages) => [...prevMessages, data]);
        }
      });

      axios
        .get(`/projects/get-project/${project._id}`)
        .then((res) => {
          if (res.data?.project) {
            setProject(res.data.project);
            setFileTree(res.data.project.fileTree || {});
          }
        })
        .catch((err) => console.log(err));
    }

    // container and users list do not require project id
    if (!webContainer) {
      getWebContainer()
        .then((container) => {
          setWebContainer(container);
          console.log("container started");

          // Sanitize any preloaded worker links injected by the WebContainer script
          // to avoid the "preload but not used" browser warning. We prefer to
          // set an appropriate `as` attribute when possible or remove the link
          // if it's definitely unused.
          try {
            if (typeof document !== "undefined") {
              const preloadLinks = Array.from(
                document.querySelectorAll('link[rel="preload"]'),
              );
              preloadLinks.forEach((link) => {
                const href = link.href || "";
                if (
                  href.includes("fetch.worker") ||
                  href.includes("w-corp-staticblitz")
                ) {
                  // Prefer to mark it as a script so browsers treat it appropriately;
                  // if that still triggers a warning you can remove the link instead.
                  link.setAttribute("as", "script");
                  console.log("Adjusted preload link for:", href);
                  // If you prefer removal instead of adjusting, uncomment the next line:
                  // link.remove();
                }
              });
            }
          } catch (e) {
            console.warn("Failed to sanitize preload links", e);
          }
        })
        .catch((err) => console.log(err));
    }

    axios
      .get("/users/all")
      .then((res) => {
        setUsers(res.data.users || []);
      })
      .catch((err) => console.log(err));

    // watch for project._id so listeners initialize when project becomes available
  }, [project?._id]);

  // auto-scroll when messages change
  useEffect(() => {
    if (messageBox.current) {
      messageBox.current.scrollTop = messageBox.current.scrollHeight;
    }
  }, [messages]);

  function saveFileTree(ft) {
    if (!project?._id) {
      console.warn("Cannot save file tree: missing project id");
      return;
    }
    const projectId =
      project._id &&
      (project._id.toString ? project._id.toString() : String(project._id));
    axios
      .put("/projects/update-file-tree", {
        projectId,
        fileTree: ft,
      })
      .then((res) => {
        console.log(res.data);
      })
      .catch((err) => {
        console.log(err);
      });
  }

  function safeHighlight(code, lang = "javascript") {
    try {
      return hljs.highlight(lang, code).value;
    } catch (e) {
      // fall back to escaped text
      return code
        .replace(/&/g, "&amp;")
        .replace(/</g, "&lt;")
        .replace(/>/g, "&gt;");
    }
  }

  return (
    <main className="h-screen w-screen flex">
      <section className="left relative flex flex-col h-screen min-w-96 bg-slate-300">
        <header className="flex justify-between items-center p-2 px-4 w-full bg-slate-100 absolute z-10 top-0">
          <button className="flex gap-2" onClick={() => setIsModalOpen(true)}>
            <i className="ri-add-fill mr-1"></i>
            <p>Add collaborator</p>
          </button>
          <button
            onClick={() => setIsSidePanelOpen(!isSidePanelOpen)}
            className="p-2"
          >
            <i className="ri-group-fill"></i>
          </button>
        </header>
        <div className="conversation-area pt-14 pb-10 flex-grow flex flex-col h-full relative">
          <div
            ref={messageBox}
            className="message-box p-1 flex-grow flex flex-col gap-1 overflow-auto max-h-full scrollbar-hide"
          >
            {messages.map((msg, index) => {
              const senderId = msg?.sender?._id ?? msg?.sender?.id;
              const mine =
                user &&
                senderId ===
                  (user._id?.toString ? user._id.toString() : user._id);
              const key = msg._id ?? `${senderId}-${index}`;
              return (
                <div
                  key={key}
                  className={`${senderId === "ai" ? "max-w-80" : "max-w-52"} ${mine && "ml-auto"} message flex flex-col p-2 bg-slate-50 w-fit rounded-md`}
                >
                  <small className="opacity-65 text-xs">
                    {msg.sender?.email ?? ""}
                  </small>
                  <div className="text-sm">
                    {senderId === "ai" ? (
                      WriteAiMessage(msg.message)
                    ) : (
                      <p>{msg.message}</p>
                    )}
                  </div>
                </div>
              );
            })}
          </div>

          <div className="inputField w-full flex absolute bottom-0">
            <input
              value={message}
              onChange={(e) => setMessage(e.target.value)}
              className="p-2 px-4 border-none outline-none flex-grow"
              type="text"
              placeholder="Enter message"
            />
            <button onClick={send} className="px-5 bg-slate-950 text-white">
              <i className="ri-send-plane-fill"></i>
            </button>
          </div>
        </div>
        <div
          className={`sidePanel w-full h-full flex flex-col gap-2 bg-slate-50 absolute transition-all ${isSidePanelOpen ? "translate-x-0" : "-translate-x-full"} top-0`}
        >
          <header className="flex justify-between items-center px-4 p-2 bg-slate-200">
            <h1 className="font-semibold text-lg">Collaborators</h1>
            <button
              onClick={() => setIsSidePanelOpen(!isSidePanelOpen)}
              className="p-2"
            >
              <i className="ri-close-fill"></i>
            </button>
          </header>
          <div className="users flex flex-col gap-2">
            {project?.users?.map((u, idx) => (
              <div
                key={u._id ?? u.id ?? u.email ?? idx}
                className="user cursor-pointer hover:bg-slate-200 p-2 flex gap-2 items-center"
              >
                <div className="aspect-square rounded-full w-fit h-fit flex items-center justify-center p-5 text-white bg-slate-600">
                  <i className="ri-user-fill absolute"></i>
                </div>
                <h1 className="font-semibold text-lg">{u.email}</h1>
              </div>
            ))}
          </div>
        </div>
      </section>

      <section className="right  bg-red-50 flex-grow h-full flex">
        <div className="explorer h-full max-w-64 min-w-52 bg-slate-200">
          <div className="file-tree w-full">
            {Object.keys(fileTree).map((file) => (
              <button
                key={file}
                onClick={() => {
                  setCurrentFile(file);
                  setOpenFiles((prev) => [
                    ...Array.from(new Set([...prev, file])),
                  ]);
                }}
                className="tree-element cursor-pointer p-2 px-4 flex items-center gap-2 bg-slate-300 w-full"
              >
                <p className="font-semibold text-lg">{file}</p>
              </button>
            ))}
          </div>
        </div>

        <div className="code-editor flex flex-col flex-grow h-full shrink">
          <div className="top flex justify-between w-full">
            <div className="files flex">
              {openFiles.map((file) => (
                <button
                  key={file}
                  onClick={() => setCurrentFile(file)}
                  className={`open-file cursor-pointer p-2 px-4 flex items-center w-fit gap-2 bg-slate-300 ${currentFile === file ? "bg-slate-400" : ""}`}
                >
                  <p className="font-semibold text-lg">{file}</p>
                </button>
              ))}
            </div>

            <div className="actions flex gap-2">
              <button
                onClick={async () => {
                  if (!webContainer) {
                    console.warn("webContainer not ready");
                    return;
                  }
                  try {
                    await webContainer.mount(fileTree);

                    const installProcess = await webContainer.spawn("npm", [
                      "install",
                    ]);
                    installProcess.output.pipeTo(
                      new WritableStream({
                        write(chunk) {
                          console.log(chunk);
                        },
                      }),
                    );

                    if (runProcess) {
                      runProcess.kill();
                    }

                    let tempRunProcess = await webContainer.spawn("npm", [
                      "start",
                    ]);
                    tempRunProcess.output.pipeTo(
                      new WritableStream({
                        write(chunk) {
                          console.log(chunk);
                        },
                      }),
                    );

                    setRunProcess(tempRunProcess);

                    webContainer.on("server-ready", (port, url) => {
                      console.log(port, url);
                      setIframeUrl(url);
                    });
                  } catch (e) {
                    console.error(e);
                  }
                }}
                className="p-2 px-4 bg-slate-300 text-white"
              >
                run
              </button>
            </div>
          </div>

          <div className="bottom flex flex-grow max-w-full shrink overflow-auto">
            {fileTree[currentFile] && (
              <div className="code-editor-area h-full overflow-auto flex-grow bg-slate-50">
                <pre className="hljs h-full">
                  <code
                    className="hljs h-full outline-none"
                    contentEditable
                    suppressContentEditableWarning
                    onBlur={(e) => {
                      const updatedContent = e.target.innerText;
                      const ft = {
                        ...fileTree,
                        [currentFile]: {
                          file: { contents: updatedContent },
                        },
                      };
                      setFileTree(ft);
                      saveFileTree(ft);
                    }}
                    dangerouslySetInnerHTML={{
                      __html: safeHighlight(
                        fileTree[currentFile].file?.contents || "",
                      ),
                    }}
                    style={{
                      whiteSpace: "pre-wrap",
                      paddingBottom: "25rem",
                      counterSet: "line-numbering",
                    }}
                  />
                </pre>
              </div>
            )}
          </div>
        </div>

        {iframeUrl && webContainer && (
          <div className="flex min-w-96 flex-col h-full">
            <div className="address-bar">
              <input
                type="text"
                onChange={(e) => setIframeUrl(e.target.value)}
                value={iframeUrl}
                className="w-full p-2 px-4 bg-slate-200"
              />
            </div>
            <iframe src={iframeUrl} className="w-full h-full"></iframe>
          </div>
        )}
      </section>

      {isModalOpen && (
        <div
          className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center"
          onClick={(e) => {
            console.log("modal overlay clicked", e.target);
          }}
        >
          <div
            className="bg-white p-4 rounded-md w-96 max-w-full relative"
            onClick={(e) => e.stopPropagation()}
          >
            <header className="flex justify-between items-center mb-4">
              <h2 className="text-xl font-semibold">
                Select User{" "}
                <span className="text-sm opacity-70">
                  ({selectedUserId.length} selected)
                </span>
              </h2>
              <div className="flex gap-2 items-center">
                {/* <button
                  onClick={() => {
                    if (users && users[0])
                      handleUserClick(
                        users[0]._id ?? users[0].id ?? users[0].email,
                      );
                  }}
                  className="text-sm px-2 py-1 bg-slate-100 rounded"
                >
                  Select 1st
                </button>
                <button
                  onClick={() =>
                    console.log("selection debug:", selectedUserId)
                  }
                  className="text-sm px-2 py-1 bg-slate-100 rounded"
                >
                  Log sel
                </button>
                <button
                  onClick={() => setSelectedUserId([])}
                  className="text-sm px-2 py-1 bg-slate-100 rounded"
                >
                  Clear
                </button> */}
                <button onClick={() => setIsModalOpen(false)} className="p-2">
                  <i className="ri-close-fill"></i>
                </button>
              </div>
            </header>
            <div className="users-list flex flex-col gap-2 mb-16 max-h-96 overflow-auto">
              {users.map((u, idx) => {
                const userId = u._id ?? u.id ?? u.email;
                const userIdStr =
                  userId &&
                  (userId.toString ? userId.toString() : String(userId));
                const isSelected = selectedUserId.includes(userIdStr);
                return (
                  <div
                    key={userIdStr ?? idx}
                    role="button"
                    tabIndex={0}
                    onKeyDown={(e) => {
                      if (e.key === "Enter" || e.key === " ") {
                        e.preventDefault();
                        handleUserClick(userIdStr);
                      }
                    }}
                    className={`user cursor-pointer hover:bg-slate-200 ${isSelected ? "bg-slate-200" : ""} p-2 flex gap-2 items-center`}
                    onClick={() => {
                      console.log(
                        "Selecting user:",
                        userIdStr,
                        "currently selected:",
                        selectedUserId,
                      );
                      handleUserClick(userIdStr);
                    }}
                  >
                    <div
                      className="aspect-square relative rounded-full w-fit h-fit flex items-center justify-center p-5 text-white bg-slate-600"
                      onClick={(e) => {
                        e.stopPropagation();
                        handleUserClick(userIdStr);
                      }}
                    >
                      <i className="ri-user-fill absolute"></i>
                    </div>
                    <h1
                      className="font-semibold text-lg"
                      onClick={(e) => {
                        e.stopPropagation();
                        handleUserClick(userIdStr);
                      }}
                    >
                      {u.email}
                    </h1>
                  </div>
                );
              })}
            </div>
            <button
              onClick={addCollaborators}
              className="absolute bottom-4 left-1/2 transform -translate-x-1/2 px-4 py-2 bg-blue-600 text-white rounded-md"
            >
              Add Collaborators
            </button>
          </div>
        </div>
      )}
    </main>
  );
};

export default Project;
// ...existing code...
