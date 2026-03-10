import { db, auth } from './firebase';
import { collection, getDocs, addDoc, updateDoc, deleteDoc, doc, query, where, getDoc, setDoc } from 'firebase/firestore';
import { handleFirestoreError, OperationType } from './contexts/FirebaseContext';

const originalFetch = window.fetch;

export const customFetch = async (input: RequestInfo | URL, init?: RequestInit) => {
  const url = typeof input === 'string' ? input : input.toString();
  
  if (!url.startsWith('/api/')) {
    return originalFetch(input, init);
  }

  const method = init?.method || 'GET';
  const body = init?.body ? JSON.parse(init.body as string) : null;
  const uid = auth.currentUser?.uid;

  if (!uid) {
    return new Response(JSON.stringify({ error: 'Unauthorized' }), { status: 401 });
  }

  try {
    // Helper to create response
    const jsonResponse = (data: any) => new Response(JSON.stringify(data), {
      status: 200,
      headers: { 'Content-Type': 'application/json' }
    });

    // Route: /api/funcionarios
    if (url.startsWith('/api/funcionarios')) {
      const colRef = collection(db, 'funcionarios');
      if (method === 'GET') {
        const q = query(colRef, where('uid', '==', uid));
        const snapshot = await getDocs(q);
        return jsonResponse(snapshot.docs.map(d => ({ id: d.id, ...d.data() })));
      } else if (method === 'POST') {
        const docRef = doc(colRef);
        setDoc(docRef, { ...body, uid }).catch(e => console.error('Offline write error:', e));
        return jsonResponse({ id: docRef.id, ...body });
      } else if (method === 'DELETE') {
        const id = url.split('/').pop();
        if (id) deleteDoc(doc(db, 'funcionarios', id)).catch(e => console.error('Offline delete error:', e));
        return jsonResponse({ success: true });
      }
    }

    // Route: /api/epis
    if (url.startsWith('/api/epis')) {
      const colRef = collection(db, 'epis');
      if (method === 'GET') {
        const q = query(colRef, where('uid', '==', uid));
        const snapshot = await getDocs(q);
        return jsonResponse(snapshot.docs.map(d => ({ id: d.id, ...d.data() })));
      } else if (method === 'POST') {
        const docRef = doc(colRef);
        setDoc(docRef, { ...body, uid }).catch(e => console.error('Offline write error:', e));
        return jsonResponse({ id: docRef.id, ...body });
      } else if (method === 'DELETE') {
        const id = url.split('/').pop();
        if (id) deleteDoc(doc(db, 'epis', id)).catch(e => console.error('Offline delete error:', e));
        return jsonResponse({ success: true });
      }
    }

    // Route: /api/apr
    if (url.startsWith('/api/apr')) {
      const colRef = collection(db, 'aprs');
      if (method === 'GET') {
        const q = query(colRef, where('uid', '==', uid));
        const snapshot = await getDocs(q);
        return jsonResponse(snapshot.docs.map(d => ({ id: d.id, ...d.data() })));
      } else if (method === 'POST') {
        const docRef = doc(colRef);
        setDoc(docRef, { ...body, uid }).catch(e => console.error('Offline write error:', e));
        return jsonResponse({ id: docRef.id, ...body });
      } else if (method === 'DELETE') {
        const id = url.split('/').pop();
        if (id) deleteDoc(doc(db, 'aprs', id)).catch(e => console.error('Offline delete error:', e));
        return jsonResponse({ success: true });
      }
    }

    // Route: /api/inspecoes
    if (url.startsWith('/api/inspecoes')) {
      const colRef = collection(db, 'inspecoes');
      if (method === 'GET') {
        const q = query(colRef, where('uid', '==', uid));
        const snapshot = await getDocs(q);
        return jsonResponse(snapshot.docs.map(d => ({ id: d.id, ...d.data() })));
      } else if (method === 'POST') {
        const docRef = doc(colRef);
        setDoc(docRef, { ...body, uid }).catch(e => console.error('Offline write error:', e));
        return jsonResponse({ id: docRef.id, ...body });
      } else if (method === 'DELETE') {
        const id = url.split('/').pop();
        if (id) deleteDoc(doc(db, 'inspecoes', id)).catch(e => console.error('Offline delete error:', e));
        return jsonResponse({ success: true });
      }
    }

    // Route: /api/dds
    if (url.startsWith('/api/dds')) {
      const colRef = collection(db, 'dds');
      if (method === 'GET') {
        const q = query(colRef, where('uid', '==', uid));
        const snapshot = await getDocs(q);
        return jsonResponse(snapshot.docs.map(d => ({ id: d.id, ...d.data() })));
      } else if (method === 'POST') {
        const docRef = doc(colRef);
        setDoc(docRef, { ...body, uid }).catch(e => console.error('Offline write error:', e));
        return jsonResponse({ id: docRef.id, ...body });
      } else if (method === 'DELETE') {
        const id = url.split('/').pop();
        if (id) deleteDoc(doc(db, 'dds', id)).catch(e => console.error('Offline delete error:', e));
        return jsonResponse({ success: true });
      }
    }

    // Route: /api/dds/assinar
    if (url.startsWith('/api/dds/assinar')) {
      const colRef = collection(db, 'assinaturas_dds');
      if (method === 'POST') {
        const docRef = doc(colRef);
        setDoc(docRef, { ...body, uid }).catch(e => console.error('Offline write error:', e));
        return jsonResponse({ id: docRef.id, ...body });
      }
    }

    // Route: /api/pgr
    if (url.startsWith('/api/pgr')) {
      const colRef = collection(db, 'pgr_riscos');
      if (method === 'GET') {
        const q = query(colRef, where('uid', '==', uid));
        const snapshot = await getDocs(q);
        return jsonResponse(snapshot.docs.map(d => ({ id: d.id, ...d.data() })));
      } else if (method === 'POST') {
        const docRef = doc(colRef);
        setDoc(docRef, { ...body, uid }).catch(e => console.error('Offline write error:', e));
        return jsonResponse({ id: docRef.id, ...body });
      } else if (method === 'DELETE') {
        const id = url.split('/').pop();
        if (id) deleteDoc(doc(db, 'pgr_riscos', id)).catch(e => console.error('Offline delete error:', e));
        return jsonResponse({ success: true });
      }
    }

    // Route: /api/fds/novo
    if (url.startsWith('/api/fds/novo')) {
      const colRef = collection(db, 'fds_produtos');
      if (method === 'POST') {
        const docRef = doc(colRef);
        setDoc(docRef, { ...body, uid }).catch(e => console.error('Offline write error:', e));
        return jsonResponse({ id: docRef.id, ...body });
      }
    }

    // Route: /api/fds/pesquisa
    if (url.startsWith('/api/fds/pesquisa')) {
      const colRef = collection(db, 'fds_produtos');
      if (method === 'GET') {
        const q = query(colRef, where('uid', '==', uid));
        const snapshot = await getDocs(q);
        const allDocs = snapshot.docs.map(d => ({ id: d.id, ...d.data() }));
        
        const searchParams = new URL(url, window.location.origin).searchParams;
        const queryParam = searchParams.get('q')?.toLowerCase();
        
        if (queryParam) {
          const filtered = allDocs.filter((d: any) => d.nome.toLowerCase().includes(queryParam));
          return jsonResponse(filtered);
        }
        return jsonResponse(allDocs);
      }
    }

    // Route: /api/fds
    if (url.startsWith('/api/fds')) {
      if (method === 'DELETE') {
        const id = url.split('/').pop();
        if (id) deleteDoc(doc(db, 'fds_produtos', id)).catch(e => console.error('Offline delete error:', e));
        return jsonResponse({ success: true });
      }
    }

    // Route: /api/fotos
    if (url.startsWith('/api/fotos')) {
      const colRef = collection(db, 'fotos');
      if (method === 'GET') {
        const q = query(colRef, where('uid', '==', uid));
        const snapshot = await getDocs(q);
        return jsonResponse(snapshot.docs.map(d => ({ id: d.id, ...d.data() })));
      } else if (method === 'POST') {
        const docRef = doc(colRef);
        setDoc(docRef, { ...body, uid }).catch(e => console.error('Offline write error:', e));
        return jsonResponse({ id: docRef.id, ...body });
      } else if (method === 'DELETE') {
        const id = url.split('/').pop();
        if (id) deleteDoc(doc(db, 'fotos', id)).catch(e => console.error('Offline delete error:', e));
        return jsonResponse({ success: true });
      }
    }

    // Route: /api/dashboard/summary
    if (url.startsWith('/api/dashboard/summary')) {
      if (method === 'GET') {
        const aprsQ = query(collection(db, 'aprs'), where('uid', '==', uid));
        const pgrQ = query(collection(db, 'pgr_riscos'), where('uid', '==', uid));
        const episQ = query(collection(db, 'epis'), where('uid', '==', uid));
        
        const [aprs, pgrs, epis] = await Promise.all([
          getDocs(aprsQ),
          getDocs(pgrQ),
          getDocs(episQ)
        ]);

        return jsonResponse({
          aprs_emitidas: aprs.size,
          pgr_atrasados: pgrs.docs.filter(d => d.data().status_acao === 'Atrasado').length,
          epis_vencendo: epis.size // Simplified logic for demo
        });
      }
    }

    // Route: /api/relatorios/geral
    if (url.startsWith('/api/relatorios/geral')) {
      if (method === 'GET') {
        const aprsQ = query(collection(db, 'aprs'), where('uid', '==', uid));
        const pgrQ = query(collection(db, 'pgr_riscos'), where('uid', '==', uid));
        const inspQ = query(collection(db, 'inspecoes'), where('uid', '==', uid));
        
        const [aprs, pgrs, insps] = await Promise.all([
          getDocs(aprsQ),
          getDocs(pgrQ),
          getDocs(inspQ)
        ]);

        return jsonResponse({
          aprs: aprs.docs.map(d => ({ id: d.id, ...d.data() })),
          pgr: pgrs.docs.map(d => ({ id: d.id, ...d.data() })),
          inspecoes: insps.docs.map(d => ({ id: d.id, ...d.data() }))
        });
      }
    }

    return jsonResponse({ error: 'Route not found' });
  } catch (error) {
    handleFirestoreError(error, OperationType.WRITE, url);
    return new Response(JSON.stringify({ error: String(error) }), { status: 500 });
  }
};

try {
  Object.defineProperty(window, 'fetch', {
    value: customFetch,
    writable: true,
    configurable: true,
  });
} catch (e) {
  console.error('Failed to override window.fetch:', e);
}
