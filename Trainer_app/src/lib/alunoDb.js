import { supabase } from '../supabase'

/**
 * Acesso a dados do link público (aluno/responsável).
 * Com token definido: tudo passa por funções RPC do banco (sem acesso direto às tabelas).
 * Sem token (professor logado): consulta direta, protegida por RLS.
 */
let _token = null
export const setAlunoToken = (t) => { _token = t || null }
export const getAlunoToken = () => _token

const ORDEM = { student_goals: 'created_at' }

export async function lerTabela(studentId, tabela, limite = 500, { exerciseId } = {}) {
  if (_token) {
    const { data, error } = await supabase.rpc('aluno_ler', {
      p_token: _token, p_tabela: tabela, p_limite: limite, p_exercise_id: exerciseId ? String(exerciseId) : null,
    })
    return { data: data || [], error }
  }
  let q = supabase.from(tabela).select('*').eq('student_id', studentId)
    .order(ORDEM[tabela] || 'date', { ascending: false }).limit(limite)
  if (exerciseId) q = q.eq('exercise_id', exerciseId)
  return q
}

export async function inserir(tabela, row) {
  if (_token) {
    const { data, error } = await supabase.rpc('aluno_inserir', { p_token: _token, p_tabela: tabela, p_dados: row })
    return { data, error }
  }
  return supabase.from(tabela).insert([row]).select().single()
}

export async function atualizar(tabela, id, patch) {
  if (_token) {
    const { data, error } = await supabase.rpc('aluno_atualizar', { p_token: _token, p_tabela: tabela, p_id: String(id), p_dados: patch })
    return { data, error }
  }
  return supabase.from(tabela).update(patch).eq('id', id)
}

export async function excluirMeta(id) {
  if (_token) {
    const { data, error } = await supabase.rpc('aluno_excluir_meta', { p_token: _token, p_id: String(id) })
    return { data, error }
  }
  return supabase.from('student_goals').delete().eq('id', id)
}
