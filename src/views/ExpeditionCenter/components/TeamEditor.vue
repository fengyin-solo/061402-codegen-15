<template>
  <div class="team-editor">
    <div class="editor-header">
      <h3>👥 远征队伍管理</h3>
      <el-button type="primary" @click="$emit('create-team')">
        ➕ 创建新队伍
      </el-button>
    </div>

    <div class="teams-list">
      <div v-if="expeditionTeams.length === 0" class="empty-state">
        <div class="empty-icon">📭</div>
        <p>暂无远征队伍，点击上方按钮创建</p>
      </div>
      
      <div v-for="team in expeditionTeams" :key="team.id" class="team-card" :class="team.status">
        <div class="team-header">
          <div class="team-title">
            <span class="team-icon">🎯</span>
            <span class="team-name">{{ team.name }}</span>
            <el-tag :type="getStatusTagType(team.status)" size="small">
              {{ getStatusText(team.status) }}
            </el-tag>
          </div>
          <div class="team-actions">
            <el-button v-if="team.status === 'draft'" size="small" @click="editTeam(team)">
              编辑
            </el-button>
            <el-button 
              v-if="team.status === 'draft' && team.approvalStatus === 'approved'" 
              size="small" 
              type="success" 
              @click="startExpedition(team.id)"
            >
              出发
            </el-button>
            <el-button 
              v-if="team.status === 'draft' && team.approvalStatus !== 'pending'" 
              size="small" 
              type="primary" 
              @click="submitApproval(team.id)"
            >
              提交审批
            </el-button>
            <el-button v-if="team.status === 'ongoing'" size="small" type="warning" @click="viewProgress(team)">
              查看进度
            </el-button>
            <el-button v-if="team.status === 'draft'" size="small" type="danger" @click="deleteTeam(team.id)">
              删除
            </el-button>
          </div>
        </div>

        <div class="team-body">
          <div class="team-section">
            <div class="section-label">队员</div>
            <div class="team-members">
              <div v-for="memberId in team.members" :key="memberId" class="member-tag">
                <span class="member-avatar">{{ getMemberById(memberId)?.avatar }}</span>
                <span class="member-name">{{ getMemberById(memberId)?.name }}</span>
              </div>
              <span v-if="team.members.length === 0" class="empty-text">未选择队员</span>
            </div>
          </div>

          <div class="team-section">
            <div class="section-label">路线</div>
            <div class="team-route">
              <template v-if="getRouteById(team.routeId)">
                <span class="route-icon">{{ getRouteById(team.routeId)?.icon }}</span>
                <span class="route-name">{{ getRouteById(team.routeId)?.name }}</span>
                <el-tag size="small" type="warning">
                  难度 {{ getDifficultyText(getRouteById(team.routeId)?.difficulty) }}
                </el-tag>
              </template>
              <span v-else class="empty-text">未选择路线</span>
            </div>
          </div>

          <div class="team-section">
            <div class="section-label">补给</div>
            <div class="team-supply">
              <template v-if="getSupplyPlanById(team.supplyId)">
                <span class="supply-name">{{ getSupplyPlanById(team.supplyId)?.name }}</span>
                <span class="supply-desc">{{ getSupplyPlanById(team.supplyId)?.description }}</span>
              </template>
              <span v-else class="empty-text">未选择补给方案</span>
            </div>
          </div>
        </div>

        <div class="team-footer">
          <div class="team-info">
            <span>创建时间: {{ team.createTime }}</span>
            <span v-if="team.startTime">出发时间: {{ team.startTime }}</span>
            <span v-if="team.approvalStatus">
              审批状态: 
              <el-tag :type="getApprovalTagType(team.approvalStatus)" size="small">
                {{ getApprovalText(team.approvalStatus) }}
              </el-tag>
            </span>
          </div>
          <div v-if="team.status === 'ongoing'" class="progress-bar">
            <span class="progress-label">进度</span>
            <div class="progress-bg">
              <div class="progress-fill" :style="{ width: team.progress + '%' }"></div>
            </div>
            <span class="progress-value">{{ team.progress }}%</span>
          </div>
        </div>
      </div>
    </div>
  </div>
</template>

<script setup>
import { computed } from 'vue';
import { ElMessage, ElMessageBox } from 'element-plus';
import { useExpeditionStore } from '../../../store';

const emit = defineEmits(['create-team', 'edit-team']);
const expeditionStore = useExpeditionStore();

const expeditionTeams = computed(() => expeditionStore.expeditionTeams);
const getMemberById = (id) => expeditionStore.getMemberById(id);
const getRouteById = (id) => expeditionStore.getRouteById(id);
const getSupplyPlanById = (id) => expeditionStore.getSupplyPlanById(id);

const getStatusText = (status) => {
  const statusMap = {
    draft: '草稿',
    ongoing: '进行中',
    completed: '已完成',
    failed: '失败'
  };
  return statusMap[status] || status;
};

const getStatusTagType = (status) => {
  const typeMap = {
    draft: 'info',
    ongoing: 'primary',
    completed: 'success',
    failed: 'danger'
  };
  return typeMap[status] || 'info';
};

const getApprovalText = (status) => {
  const statusMap = {
    pending: '待审批',
    approved: '已通过',
    rejected: '已拒绝'
  };
  return statusMap[status] || status;
};

const getApprovalTagType = (status) => {
  const typeMap = {
    pending: 'warning',
    approved: 'success',
    rejected: 'danger'
  };
  return typeMap[status] || 'info';
};

const getDifficultyText = (level) => {
  const levels = ['', '简单', '普通', '困难', '极难', '噩梦'];
  return levels[level] || level;
};

const editTeam = (team) => {
  emit('edit-team', team);
};

const submitApproval = (teamId) => {
  expeditionStore.submitForApproval(teamId);
  ElMessage.success('已提交审批');
};

const startExpedition = (teamId) => {
  const team = expeditionStore.getTeamById(teamId);
  if (!team.members.length) {
    ElMessage.error('请先添加队员');
    return;
  }
  if (!team.routeId) {
    ElMessage.error('请先选择路线');
    return;
  }
  if (!team.supplyId) {
    ElMessage.error('请先选择补给方案');
    return;
  }
  
  ElMessageBox.confirm(
    '确定要开始远征吗？一旦出发将无法撤回。',
    '开始远征',
    {
      confirmButtonText: '出发！',
      cancelButtonText: '取消',
      type: 'warning'
    }
  ).then(() => {
    expeditionStore.startExpedition(teamId);
    ElMessage.success('远征队伍已出发！');
  }).catch(() => {});
};

const viewProgress = (team) => {
  ElMessage.info(`队伍进度: ${team.progress}%`);
};

const deleteTeam = (teamId) => {
  ElMessageBox.confirm(
    '确定要删除这支队伍吗？',
    '删除确认',
    {
      confirmButtonText: '删除',
      cancelButtonText: '取消',
      type: 'danger'
    }
  ).then(() => {
    expeditionStore.deleteExpeditionTeam(teamId);
    ElMessage.success('队伍已删除');
  }).catch(() => {});
};
</script>

<style scoped>
.team-editor {
  color: white;
}

.editor-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 20px;
}

.editor-header h3 {
  margin: 0;
  font-size: 20px;
}

.teams-list {
  display: flex;
  flex-direction: column;
  gap: 16px;
}

.empty-state {
  text-align: center;
  padding: 60px 20px;
  background: rgba(255, 255, 255, 0.05);
  border-radius: 12px;
}

.empty-icon {
  font-size: 48px;
  margin-bottom: 16px;
}

.empty-state p {
  margin: 0;
  opacity: 0.7;
}

.team-card {
  background: rgba(255, 255, 255, 0.08);
  border-radius: 12px;
  padding: 20px;
  border: 1px solid rgba(255, 255, 255, 0.1);
  transition: all 0.3s ease;
}

.team-card:hover {
  background: rgba(255, 255, 255, 0.12);
}

.team-card.ongoing {
  border-color: rgba(102, 126, 234, 0.5);
  background: linear-gradient(135deg, rgba(102, 126, 234, 0.1) 0%, rgba(118, 75, 162, 0.1) 100%);
}

.team-card.completed {
  border-color: rgba(103, 194, 58, 0.3);
}

.team-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 16px;
  padding-bottom: 12px;
  border-bottom: 1px solid rgba(255, 255, 255, 0.1);
}

.team-title {
  display: flex;
  align-items: center;
  gap: 10px;
}

.team-icon {
  font-size: 24px;
}

.team-name {
  font-size: 18px;
  font-weight: bold;
}

.team-actions {
  display: flex;
  gap: 8px;
}

.team-body {
  display: grid;
  grid-template-columns: repeat(3, 1fr);
  gap: 20px;
  margin-bottom: 16px;
}

.team-section {
  background: rgba(0, 0, 0, 0.2);
  border-radius: 8px;
  padding: 12px;
}

.section-label {
  font-size: 12px;
  opacity: 0.7;
  margin-bottom: 8px;
}

.team-members {
  display: flex;
  flex-wrap: wrap;
  gap: 6px;
}

.member-tag {
  display: flex;
  align-items: center;
  gap: 4px;
  background: rgba(255, 255, 255, 0.1);
  padding: 4px 10px;
  border-radius: 12px;
  font-size: 12px;
}

.member-avatar {
  font-size: 14px;
}

.member-name {
  font-size: 12px;
}

.team-route {
  display: flex;
  align-items: center;
  gap: 8px;
  flex-wrap: wrap;
}

.route-icon {
  font-size: 20px;
}

.route-name {
  font-weight: 500;
}

.team-supply {
  display: flex;
  flex-direction: column;
  gap: 4px;
}

.supply-name {
  font-weight: 500;
}

.supply-desc {
  font-size: 12px;
  opacity: 0.7;
}

.empty-text {
  font-size: 12px;
  opacity: 0.5;
  font-style: italic;
}

.team-footer {
  display: flex;
  justify-content: space-between;
  align-items: center;
  padding-top: 12px;
  border-top: 1px solid rgba(255, 255, 255, 0.1);
  font-size: 12px;
  opacity: 0.8;
}

.team-info {
  display: flex;
  gap: 16px;
  flex-wrap: wrap;
}

.progress-bar {
  display: flex;
  align-items: center;
  gap: 10px;
}

.progress-label {
  font-size: 12px;
}

.progress-bg {
  width: 150px;
  height: 8px;
  background: rgba(0, 0, 0, 0.3);
  border-radius: 4px;
  overflow: hidden;
}

.progress-fill {
  height: 100%;
  background: linear-gradient(90deg, #67c23a, #409eff);
  border-radius: 4px;
  transition: width 0.3s ease;
}

.progress-value {
  font-size: 12px;
  font-weight: bold;
  min-width: 40px;
}

@media (max-width: 768px) {
  .team-body {
    grid-template-columns: 1fr;
  }
  
  .team-header {
    flex-direction: column;
    align-items: flex-start;
    gap: 12px;
  }
  
  .team-footer {
    flex-direction: column;
    align-items: flex-start;
    gap: 10px;
  }
}
</style>
