import { StatusBar } from 'expo-status-bar';
import { StyleSheet, Text, View, TextInput, TouchableOpacity, ScrollView, Alert, FlatList } from 'react-native';
import {
  Banco, createTable, insertUsuario, selectUsuarios, selectUsuarioById, selectUsuarioNome
  , deleteUsuario, updateUsuario, dropTable
} from './Banco/Config';

import { useEffect, useState } from 'react';

export default function App() {
  const [db, setDb] = useState(null);
  const [usuarios, setUsuarios] = useState([]);
  const [nome, setNome] = useState('');
  const [email, setEmail] = useState('');
  const [editandoId, setEditandoId] = useState(null);
  const [busca, setBusca] = useState('');

  // Inicializar banco de dados
  useEffect(() => {
    async function Main() {
      const database = await Banco();
      setDb(database);
      await createTable(database);
      await carregarUsuarios(database);
    };
    Main();
  }, [])

  // Carregar usuários
  const carregarUsuarios = async (database) => {
    const resp = await selectUsuarios(database);
    setUsuarios(resp || []);
  };

  // Adicionar ou atualizar usuário
  const handleSalvar = async () => {
    if (!nome.trim() || !email.trim()) {
      Alert.alert('Erro', 'Nome e email são obrigatórios');
      return;
    }

    if (editandoId) {
      await updateUsuario(db, editandoId, nome, email);
      Alert.alert('Sucesso', 'Usuário atualizado com sucesso!');
      setEditandoId(null);
    } else {
      await insertUsuario(db, nome, email);
      Alert.alert('Sucesso', 'Usuário adicionado com sucesso!');
    }

    setNome('');
    setEmail('');
    await carregarUsuarios(db);
  };

  // Editar usuário
  const handleEditar = (usuario) => {
    setNome(usuario.NOME_US);
    setEmail(usuario.EMAIL_US);
    setEditandoId(usuario.ID_US);
  };

  // Deletar usuário
  const handleDeletar = async (id) => {
    Alert.alert('Confirmar', 'Tem certeza que deseja deletar?', [
      { text: 'Cancelar', onPress: () => { } },
      {
        text: 'Deletar',
        onPress: async () => {
          await deleteUsuario(db, id);
          Alert.alert('Sucesso', 'Usuário deletado com sucesso!');
          await carregarUsuarios(db);
        }
      }
    ]);
  };

  // Buscar por nome
  const handleBuscar = async () => {
    if (!busca.trim()) {
      await carregarUsuarios(db);
      return;
    }

    const resultado = await selectUsuarioNome(db, busca);
    setUsuarios(resultado || []);
  };

  // Cancelar edição
  const handleCancelar = () => {
    setNome('');
    setEmail('');
    setEditandoId(null);
  };

  return (
    <View style={styles.container}>
      <StatusBar barStyle="light-content" />

      {/* Cabeçalho */}
      <View style={styles.header}>
        <Text style={styles.titulo}>Gerenciador de Usuários</Text>
        <Text style={styles.subtitulo}>CRUD com SQLite</Text>
      </View>

      <ScrollView style={styles.scrollView} showsVerticalScrollIndicator={false}>

        {/* Formulário */}
        <View style={styles.formulario}>
          <Text style={styles.labelFormulario}>
            {editandoId ? '✏️ Editar Usuário' : '➕ Novo Usuário'}
          </Text>

          <TextInput
            style={styles.input}
            placeholder="Nome"
            placeholderTextColor="#999"
            value={nome}
            onChangeText={setNome}
          />

          <TextInput
            style={styles.input}
            placeholder="Email"
            placeholderTextColor="#999"
            value={email}
            onChangeText={setEmail}
            keyboardType="email-address"
          />

          <View style={styles.botoesFormulario}>
            <TouchableOpacity style={styles.botaoSalvar} onPress={handleSalvar}>
              <Text style={styles.textoBotao}>
                {editandoId ? 'Atualizar' : 'Adicionar'}
              </Text>
            </TouchableOpacity>

            {editandoId && (
              <TouchableOpacity style={styles.botaoCancelar} onPress={handleCancelar}>
                <Text style={styles.textoBotao}>Cancelar</Text>
              </TouchableOpacity>
            )}
          </View>
        </View>

        {/* Busca */}
        <View style={styles.busca}>
          <TextInput
            style={styles.inputBusca}
            placeholder="Buscar por nome..."
            placeholderTextColor="#999"
            value={busca}
            onChangeText={setBusca}
          />
          <TouchableOpacity style={styles.botaoBuscar} onPress={handleBuscar}>
            <Text style={styles.textoBotaoBuscar}>🔍</Text>
          </TouchableOpacity>
        </View>

        {/* Lista de Usuários */}
        <View style={styles.listaContainer}>
          <Text style={styles.labelLista}>
            📋 Usuários ({usuarios.length})
          </Text>

          {usuarios.length === 0 ? (
            <View style={styles.vazio}>
              <Text style={styles.textoVazio}>Nenhum usuário cadastrado</Text>
            </View>
          ) : (
            <FlatList
              data={usuarios}
              keyExtractor={(item) => item.ID_US.toString()}
              scrollEnabled={false}
              renderItem={({ item }) => (
                <View style={styles.usuarioCard}>
                  <View style={styles.usuarioInfo}>
                    <Text style={styles.usuarioNome}>👤 {item.NOME_US}</Text>
                    <Text style={styles.usuarioEmail}>📧 {item.EMAIL_US}</Text>
                    <Text style={styles.usuarioId}>ID: {item.ID_US}</Text>
                  </View>

                  <View style={styles.usuarioAcoes}>
                    <TouchableOpacity
                      style={styles.botaoEditar}
                      onPress={() => handleEditar(item)}
                    >
                      <Text style={styles.textoAcao}>✏️</Text>
                    </TouchableOpacity>

                    <TouchableOpacity
                      style={styles.botaoDeletar}
                      onPress={() => handleDeletar(item.ID_US)}
                    >
                      <Text style={styles.textoAcao}>🗑️</Text>
                    </TouchableOpacity>
                  </View>
                </View>
              )}
            />
          )}
        </View>

      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#f5f5f5',
  },
  header: {
    backgroundColor: '#2c3e50',
    paddingTop: 40,
    paddingBottom: 20,
    paddingHorizontal: 20,
    borderBottomLeftRadius: 20,
    borderBottomRightRadius: 20,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 3 },
    shadowOpacity: 0.3,
    shadowRadius: 5,
    elevation: 5,
  },
  titulo: {
    fontSize: 28,
    fontWeight: 'bold',
    color: '#fff',
    marginBottom: 5,
  },
  subtitulo: {
    fontSize: 14,
    color: '#ecf0f1',
  },
  scrollView: {
    flex: 1,
    paddingHorizontal: 15,
    paddingTop: 15,
  },
  formulario: {
    backgroundColor: '#fff',
    borderRadius: 12,
    padding: 20,
    marginBottom: 20,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 3,
    elevation: 3,
  },
  labelFormulario: {
    fontSize: 16,
    fontWeight: 'bold',
    color: '#2c3e50',
    marginBottom: 15,
  },
  input: {
    borderWidth: 1,
    borderColor: '#bdc3c7',
    borderRadius: 8,
    paddingHorizontal: 15,
    paddingVertical: 12,
    marginBottom: 12,
    fontSize: 14,
    color: '#2c3e50',
    backgroundColor: '#f9f9f9',
  },
  botoesFormulario: {
    flexDirection: 'row',
    gap: 10,
  },
  botaoSalvar: {
    flex: 1,
    backgroundColor: '#27ae60',
    paddingVertical: 12,
    borderRadius: 8,
    alignItems: 'center',
    shadowColor: '#27ae60',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.3,
    shadowRadius: 3,
    elevation: 3,
  },
  botaoCancelar: {
    flex: 1,
    backgroundColor: '#e74c3c',
    paddingVertical: 12,
    borderRadius: 8,
    alignItems: 'center',
    shadowColor: '#e74c3c',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.3,
    shadowRadius: 3,
    elevation: 3,
  },
  textoBotao: {
    color: '#fff',
    fontWeight: 'bold',
    fontSize: 16,
  },
  busca: {
    flexDirection: 'row',
    marginBottom: 20,
    gap: 10,
  },
  inputBusca: {
    flex: 1,
    borderWidth: 1,
    borderColor: '#3498db',
    borderRadius: 8,
    paddingHorizontal: 15,
    paddingVertical: 12,
    fontSize: 14,
    color: '#2c3e50',
    backgroundColor: '#fff',
  },
  botaoBuscar: {
    backgroundColor: '#3498db',
    paddingHorizontal: 15,
    borderRadius: 8,
    justifyContent: 'center',
    alignItems: 'center',
  },
  textoBotaoBuscar: {
    fontSize: 20,
  },
  listaContainer: {
    marginBottom: 30,
  },
  labelLista: {
    fontSize: 16,
    fontWeight: 'bold',
    color: '#2c3e50',
    marginBottom: 15,
  },
  usuarioCard: {
    backgroundColor: '#fff',
    borderRadius: 12,
    padding: 15,
    marginBottom: 12,
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    borderLeftWidth: 4,
    borderLeftColor: '#3498db',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.1,
    shadowRadius: 2,
    elevation: 2,
  },
  usuarioInfo: {
    flex: 1,
  },
  usuarioNome: {
    fontSize: 16,
    fontWeight: '600',
    color: '#2c3e50',
    marginBottom: 5,
  },
  usuarioEmail: {
    fontSize: 13,
    color: '#7f8c8d',
    marginBottom: 3,
  },
  usuarioId: {
    fontSize: 12,
    color: '#95a5a6',
    marginTop: 5,
  },
  usuarioAcoes: {
    flexDirection: 'row',
    gap: 10,
  },
  botaoEditar: {
    backgroundColor: '#f39c12',
    paddingVertical: 8,
    paddingHorizontal: 12,
    borderRadius: 6,
  },
  botaoDeletar: {
    backgroundColor: '#e74c3c',
    paddingVertical: 8,
    paddingHorizontal: 12,
    borderRadius: 6,
  },
  textoAcao: {
    fontSize: 16,
  },
  vazio: {
    backgroundColor: '#fff',
    borderRadius: 12,
    padding: 40,
    alignItems: 'center',
    borderWidth: 2,
    borderColor: '#ecf0f1',
    borderStyle: 'dashed',
  },
  textoVazio: {
    fontSize: 16,
    color: '#95a5a6',
    textAlign: 'center',
  },
});
