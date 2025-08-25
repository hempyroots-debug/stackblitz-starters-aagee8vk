// run `node index.js` in the terminal
npm install tailwindcss postcss autoprefixer vite-plugin-pwa jspdf

console.log(`Hello Node.js v${process.versions.node}!`);
import React, { useState, useMemo } from "react";
import { jsPDF } from "jspdf";
import { Button } from "@/components/ui/button";

// Perfis: gestor, comercial, supervisor
const initialUsers = [
  { email: "gestor@empresa.com", role: "gestor", password: "123" },
  { email: "joana@empresa.com", role: "comercial", password: "123" },
  { email: "rui@empresa.com", role: "comercial", password: "123" },
  { email: "supervisor@empresa.com", role: "supervisor", password: "123" }
];

export default function App() {
  const [user, setUser] = useState(null);
  const [orders, setOrders] = useState([]);
  const [completedOrders, setCompletedOrders] = useState([]);
  const [clients, setClients] = useState([]);

  // LOGIN SIMPLES
  const handleLogin = (email, password) => {
    const found = initialUsers.find(u => u.email === email && u.password === password);
    if (found) setUser(found);
    else alert("Login inválido");
  };

  // EXPORTAR PDF
  const handleExportPDF = () => {
    const doc = new jsPDF();
    doc.setFontSize(16);
    doc.text("Relatório de Encomendas", 20, 20);
    doc.setFontSize(12);

    let y = 40;
    const userOrders =
      user.role === "gestor" || user.role === "supervisor"
        ? orders
        : orders.filter(o => o.comercial === user.email);

    userOrders.forEach((order, index) => {
      doc.text(
        `${index + 1}. Data: ${order.data} | Prioridade: ${order.prioridade}\nComercial: ${order.comercial}\nCliente: ${order.cliente}\nMarca: ${order.marca} | Loja: ${order.loja}\nDescrição: ${order.descricao}`,
        20,
        y
      );
      y += 30;
      if (y > 270) {
        doc.addPage();
        y = 20;
      }
    });

    doc.save("encomendas.pdf");
  };

  // MARCAR COMO CONCLUÍDA
  const handleCompleteOrder = (orderId) => {
    setOrders(prev => {
      const orderToComplete = prev.find(o => o.id === orderId);
      if (!orderToComplete) return prev;
      const updatedOrder = {
        ...orderToComplete,
        status: "concluida",
        completionDate: new Date().toISOString().split("T")[0]
      };
      setCompletedOrders(prevCompleted => [...prevCompleted, updatedOrder]);
      return prev.filter(o => o.id !== orderId);
    });
  };

  // FILTRO DE ORDENS VISÍVEIS
  const visibleOrders = useMemo(() => {
    if (!user) return [];
    if (user.role === "gestor" || user.role === "supervisor") return orders;
    return orders.filter(o => o.comercial === user.email);
  }, [orders, user]);

  const visibleCompletedOrders = useMemo(() => completedOrders, [completedOrders]);

  // FORM LOGIN SIMPLES
  if (!user)
    return (
      <div className="p-4">
        <h1 className="text-xl font-bold mb-4">Login</h1>
        <input type="email" placeholder="Email" id="email" className="border p-1 mr-2" />
        <input type="password" placeholder="Password" id="password" className="border p-1 mr-2" />
        <Button
          onClick={() =>
            handleLogin(
              document.getElementById("email").value,
              document.getElementById("password").value
            )
          }
        >
          Entrar
        </Button>
      </div>
    );

  return (
    <div className="p-4">
      <h1 className="text-xl font-bold mb-4">Gestão de Encomendas</h1>
      <p>Bem-vindo, {user.email} ({user.role})</p>
      <Button onClick={handleExportPDF} className="mb-4">
        Exportar Encomendas para PDF
      </Button>

      <h2 className="font-semibold mt-6 mb-2">Encomendas em Curso</h2>
      {visibleOrders.length === 0 && <p>Nenhuma encomenda em curso.</p>}
      {visibleOrders.map(o => (
        <div key={o.id} className="border p-2 mb-2 rounded">
          <p><strong>Cliente:</strong> {o.cliente}</p>
          <p><strong>Marca:</strong> {o.marca}</p>
          <p><strong>Loja:</strong> {o.loja}</p>
          <p><strong>Prioridade:</strong> {o.prioridade}</p>
          {/* Botão concluir disponível para todos os perfis */}
          <Button onClick={() => handleCompleteOrder(o.id)}>Marcar como Concluída</Button>
        </div>
      ))}

      <h2 className="font-semibold mt-6 mb-2">Encomendas Concluídas</h2>
      {visibleCompletedOrders.length === 0 && <p>Nenhuma encomenda concluída.</p>}
      {visibleCompletedOrders.map(o => (
        <div key={o.id} className="border p-2 mb-2 rounded bg-gray-100">
          <p><strong>Cliente:</strong> {o.cliente}</p>
          <p><strong>Marca:</strong> {o.marca}</p>
          <p><strong>Loja:</strong> {o.loja}</p>
          <p><strong>Data da Conclusão:</strong> {o.completionDate}</p>
        </div>
      ))}
    </div>
  );
}
npm install jspdf @tailwindcss/forms
