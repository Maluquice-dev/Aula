import React, { useState, useEffect } from "react";
import { View, Text, TextInput, TouchableOpacity, StyleSheet, Alert } from "react-native";
import AsyncStorage from "@react-native-async-storage/async-storage";

const CHAVE_CONTADOR = "@contador";
const CHAVE_LIMITE = "@limite";

export default function Contador() {
  const [contador, setContador] = useState<number>(0);
  const [limite, setLimite] = useState<number>(10);
  const [textoLimite, setTextoLimite] = useState<string>(limite.toString());
  const [mensagemSalvo, setMensagemSalvo] = useState<string>("");

  useEffect(() => {
    const carregarDados = async () => {
      try {
        const sCont = await AsyncStorage.getItem(CHAVE_CONTADOR);
        const sLim = await AsyncStorage.getItem(CHAVE_LIMITE);
        if (sCont !== null) setContador(Number(sCont));
        if (sLim !== null) {
          const n = Number(sLim);
          if (!isNaN(n)) {
            setLimite(n);
            setTextoLimite(n.toString());
          }
        }
      } catch (erro) {
        console.log("Erro ao carregar dados:", erro);
      }
    };
    carregarDados();
  }, []);

  
  useEffect(() => {
    AsyncStorage.setItem(CHAVE_CONTADOR, contador.toString()).catch(e => console.log("Erro ao salvar contador", e));
  }, [contador]);

  
  const salvarLimite = async (valor: number) => {
    try {
      await AsyncStorage.setItem(CHAVE_LIMITE, valor.toString());
      setLimite(valor);
      setTextoLimite(valor.toString());
      setMensagemSalvo("Limite salvo!");
      setTimeout(() => setMensagemSalvo(""), 1400);
    } catch (erro) {
      console.log("Erro ao salvar limite:", erro);
    }
  };

  
  const confirmarSalvarLimiteDoTexto = () => {
    const valor = Number(textoLimite);
    if (!isNaN(valor) && valor >= 0) {
      salvarLimite(Math.floor(valor));
    } else {
      
      setTextoLimite(limite.toString());
      Alert.alert("Valor inválido", "Digite um número inteiro maior ou igual a 0.");
    }
  };

  const aumentar = () => {
    if (contador < limite) setContador(prev => prev + 1);
  };
  const diminuir = () => {
    if (contador > 0) setContador(prev => prev - 1);
  };

  return (
    <View style={estilos.container}>
      <Text style={estilos.titulo}>Contador de Pessoas</Text>

      <Text style={[estilos.contador, contador >= limite && estilos.alerta]}>
        {contador}
      </Text>

      <View style={estilos.botoes}>
        <TouchableOpacity style={estilos.botao} onPress={diminuir}>
          <Text style={estilos.textoBotao}>-</Text>
        </TouchableOpacity>
        <TouchableOpacity style={estilos.botao} onPress={aumentar}>
          <Text style={estilos.textoBotao}>+</Text>
        </TouchableOpacity>
      </View>

      <Text style={estilos.rotulo}>Definir limite máximo:</Text>

      <View style={{ flexDirection: "row", alignItems: "center" }}>
        <TextInput
          style={estilos.input}
          keyboardType="numeric"
          value={textoLimite}
          onChangeText={setTextoLimite}
          onEndEditing={confirmarSalvarLimiteDoTexto} 
          onSubmitEditing={confirmarSalvarLimiteDoTexto}
          returnKeyType="done"
        />
        <TouchableOpacity style={estilos.botaoPequeno} onPress={confirmarSalvarLimiteDoTexto}>
          <Text style={{ color: "#fff", fontWeight: "bold" }}>Salvar</Text>
        </TouchableOpacity>
      </View>

      {mensagemSalvo ? <Text style={{ color: "green", marginTop: 8 }}>{mensagemSalvo}</Text> : null}

      {contador >= limite && (
        <Text style={estilos.aviso}>⚠️ Limite atingido!</Text>
      )}
    </View>
  );
}

const estilos = StyleSheet.create({
  container: { flex: 1, justifyContent: "center", alignItems: "center", padding: 20, backgroundColor: "#f2f2f2" },
  titulo: { fontSize: 26, fontWeight: "bold", marginBottom: 20 },
  contador: { fontSize: 60, fontWeight: "bold", color: "#333", marginBottom: 20 },
  alerta: { color: "red" },
  botoes: { flexDirection: "row", marginBottom: 20 },
  botao: { backgroundColor: "#007bff", padding: 20, margin: 10, borderRadius: 10 },
  botaoPequeno: { backgroundColor: "#28a745", paddingVertical: 10, paddingHorizontal: 12, marginLeft: 10, borderRadius: 8 },
  textoBotao: { color: "#fff", fontSize: 30, fontWeight: "bold" },
  rotulo: { fontSize: 18, marginBottom: 5 },
  input: { borderWidth: 1, borderColor: "#ccc", width: 100, padding: 10, textAlign: "center", borderRadius: 5, marginBottom: 15, backgroundColor: "#fff" },
  aviso: { fontSize: 18, fontWeight: "bold", color: "red", marginTop: 10 },
});
