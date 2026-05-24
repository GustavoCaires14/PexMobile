import React, { useState, useEffect } from 'react';
import { 
  StyleSheet, 
  Text, 
  View, 
  TextInput, 
  TouchableOpacity, 
  FlatList, 
  SafeAreaView, 
  StatusBar,
  Alert 
} from 'react-native';
import axios from 'axios';

// Substitua pelo IP da sua máquina local se estiver testando no mesmo Wi-Fi:
// Exemplo: 'http://192.168.1.10:3001'
// Ou use a URL do seu back-end hospedado no Render:
const API_BASE_URL = "https://seu-backend-no-render.onrender.com"; 

export default function App() {
  const [transactions, setTransactions] = useState([]);
  const [desc, setDesc] = useState("");
  const [amount, setAmount] = useState("");
  const [type, setType] = useState("income"); // 'income' ou 'expense'

  // Resumos
  const [income, setIncome] = useState(0);
  const [expense, setExpense] = useState(0);
  const [total, setTotal] = useState(0);

  useEffect(() => {
    fetchTransactions();
  }, []);

  useEffect(() => {
    const totalIncome = transactions
      .filter((item) => item.type === "income")
      .reduce((acc, cur) => acc + Number(cur.amount), 0);

    const totalExpense = transactions
      .filter((item) => item.type === "expense")
      .reduce((acc, cur) => acc + Number(cur.amount), 0);

    setIncome(totalIncome.toFixed(2));
    setExpense(totalExpense.toFixed(2));
    setTotal((totalIncome - totalExpense).toFixed(2));
  }, [transactions]);

  const fetchTransactions = async () => {
    try {
      const res = await axios.get(`${API_BASE_URL}/api/transactions`);
      setTransactions(res.data);
    } catch (error) {
      console.error("Erro ao buscar dados", error);
      Alert.alert("Erro", "Não foi possível conectar ao servidor.");
    }
  };

  const handleSave = async () => {
    if (!desc || !amount) {
      return Alert.alert("Aviso", "Por favor, preencha todos os campos!");
    }

    const newTransaction = {
      desc: desc,
      amount: amount,
      type: type,
    };

    try {
      await axios.post(`${API_BASE_URL}/api/transactions`, newTransaction);
      fetchTransactions();
      setDesc("");
      setAmount("");
    } catch (error) {
      console.error(error);
      Alert.alert("Erro", "Falha ao salvar transação.");
    }
  };

  const handleDelete = async (id) => {
    try {
      await axios.delete(`${API_BASE_URL}/api/transactions/${id}`);
      fetchTransactions();
    } catch (error) {
      console.error(error);
    }
  };

  return (
    <SafeAreaView style={styles.container}>
      <StatusBar barStyle="light-content" />
      
      <View style={styles.header}>
        <Text style={styles.headerTitle}>Finance.io Mobile</Text>
      </View>

      {/* --- CARDS DE RESUMO --- */}
      <View style={styles.resumeContainer}>
        <View style={styles.resumeCard}>
          <Text style={styles.cardLabel}>Entradas</Text>
          <Text style={[styles.cardValue, { color: '#A3E635' }]}>R$ {income}</Text>
        </View>
        <View style={styles.resumeCard}>
          <Text style={styles.cardLabel}>Saídas</Text>
          <Text style={[styles.cardValue, { color: '#DC2626' }]}>R$ {expense}</Text>
        </View>
      </View>

      <View style={[styles.resumeCard, { marginHorizontal: 20, marginBottom: 20 }]}>
        <Text style={styles.cardLabel}>Saldo Geral</Text>
        <Text style={[styles.cardValue, { color: total >= 0 ? '#A3E635' : '#DC2626' }]}>
          R$ {total}
        </Text>
      </View>

      {/* --- FORMULÁRIO --- */}
      <View style={styles.form}>
        <TextInput 
          style={styles.input} 
          placeholder="Descrição" 
          placeholderTextColor="#666"
          value={desc}
          onChangeText={setDesc}
        />
        <TextInput 
          style={styles.input} 
          placeholder="Valor" 
          placeholderTextColor="#666"
          keyboardType="numeric"
          value={amount}
          onChangeText={setAmount}
        />

        {/* Seleção de Tipo */}
        <View style={styles.radioGroup}>
          <TouchableOpacity 
            style={[styles.radioButton, type === 'income' && styles.radioActiveGreen]}
            onPress={() => setType('income')}
          >
            <Text style={styles.radioText}>Entrada</Text>
          </TouchableOpacity>

          <TouchableOpacity 
            style={[styles.radioButton, type === 'expense' && styles.radioActiveRed]}
            onPress={() => setType('expense')}
          >
            <Text style={styles.radioText}>Saída</Text>
          </TouchableOpacity>
        </View>

        <TouchableOpacity style={styles.button} onPress={handleSave}>
          <Text style={styles.buttonText}>ADICIONAR</Text>
        </TouchableOpacity>
      </View>

      {/* --- LISTA DE TRANSAÇÕES --- */}
      <FlatList 
        data={transactions}
        keyExtractor={(item) => item._id}
        contentContainerStyle={{ paddingHorizontal: 20, paddingBottom: 20 }}
        renderItem={({ item }) => (
          <View style={styles.listItem}>
            <View>
              <Text style={styles.itemDesc}>{item.desc}</Text>
              <Text style={[styles.itemAmount, { color: item.type === 'expense' ? '#DC2626' : '#A3E635' }]}>
                R$ {Number(item.amount).toFixed(2)}
              </Text>
            </View>
            <TouchableOpacity onPress={() => handleDelete(item._id)}>
              <Text style={styles.deleteText}>Excluir</Text>
            </TouchableOpacity>
          </View>
        )}
      />
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#121212' },
  header: { padding: 20, alignItems: 'center', backgroundColor: '#1A1A1A' },
  headerTitle: { color: '#A3E635', fontSize: 20, fontWeight: 'bold' },
  resumeContainer: { flexDirection: 'row', padding: 20, gap: 15 },
  resumeCard: { flex: 1, backgroundColor: '#1A1A1A', padding: 15, borderRadius: 8, borderHighlight: '#333', borderWidth: 1 },
  cardLabel: { color: '#ccc', fontSize: 14 },
  cardValue: { fontSize: 18, fontWeight: 'bold', marginTop: 5 },
  form: { padding: 20, backgroundColor: '#1A1A1A', marginHorizontal: 20, borderRadius: 8, marginBottom: 20 },
  input: { backgroundColor: '#252525', color: '#fff', padding: 12, borderRadius: 6, marginBottom: 10, fontSize: 16 },
  radioGroup: { flexDirection: 'row', gap: 10, marginBottom: 15 },
  radioButton: { flex: 1, padding: 10, backgroundColor: '#252525', borderRadius: 6, alignItems: 'center' },
  radioActiveGreen: { backgroundColor: '#A3E635' },
  radioActiveRed: { backgroundColor: '#DC2626' },
  radioText: { color: '#fff', fontWeight: 'bold' },
  button: { backgroundColor: '#A3E635', padding: 15, borderRadius: 6, alignItems: 'center' },
  buttonText: { color: '#121212', fontWeight: 'bold', fontSize: 16 },
  listItem: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', backgroundColor: '#1A1A1A', padding: 15, borderRadius: 6, marginBottom: 10 },
  itemDesc: { color: '#fff', fontSize: 16, fontWeight: '500' },
  itemAmount: { fontSize: 14, marginTop: 4 },
  deleteText: { color: '#DC2626', fontWeight: 'bold' }
});