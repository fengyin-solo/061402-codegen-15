import { defineStore } from 'pinia';

export default defineStore('expedition', {
  state: () => ({
    members: [
      { id: 1, name: '张猎人', role: 'hunter', avatar: '🏹', health: 100, stamina: 80, skill: '狩猎', level: 3, status: 'idle' },
      { id: 2, name: '李木匠', role: 'carpenter', avatar: '🪓', health: 90, stamina: 70, skill: '伐木', level: 2, status: 'idle' },
      { id: 3, name: '王医生', role: 'medic', avatar: '💊', health: 85, stamina: 65, skill: '治疗', level: 4, status: 'idle' },
      { id: 4, name: '赵矿工', role: 'miner', avatar: '⛏️', health: 95, stamina: 85, skill: '采矿', level: 2, status: 'idle' },
      { id: 5, name: '孙斥候', role: 'scout', avatar: '🔭', health: 80, stamina: 95, skill: '侦查', level: 3, status: 'idle' },
      { id: 6, name: '陈渔夫', role: 'fisher', avatar: '🎣', health: 88, stamina: 75, skill: '捕鱼', level: 2, status: 'idle' }
    ],

    routes: [
      { id: 1, name: '东部森林', type: 'forest', difficulty: 1, distance: 5, duration: 2, rewards: { wood: 50, food: 30 }, risks: ['野生动物', '迷路'], icon: '🌲' },
      { id: 2, name: '北部山脉', type: 'mountain', difficulty: 3, distance: 12, duration: 4, rewards: { stone: 80, ore: 20 }, risks: ['山体滑坡', '缺氧', '野兽'], icon: '🏔️' },
      { id: 3, name: '南部海滩', type: 'beach', difficulty: 1, distance: 3, duration: 1, rewards: { food: 60, water: 40 }, risks: ['涨潮', '水母'], icon: '🏖️' },
      { id: 4, name: '西部洞穴', type: 'cave', difficulty: 4, distance: 8, duration: 3, rewards: { stone: 60, ore: 50, gem: 5 }, risks: ['坍塌', '毒气', '洞穴生物'], icon: '🕳️' },
      { id: 5, name: '神秘遗迹', type: 'ruins', difficulty: 5, distance: 15, duration: 6, rewards: { artifact: 1, gem: 20, food: 100 }, risks: ['陷阱', '守卫', '诅咒'], icon: '🏛️' }
    ],

    supplyPlans: [
      { id: 1, name: '轻装简行', food: 20, water: 20, medicine: 5, tools: 0, capacity: 'light', description: '适合短途快速行动' },
      { id: 2, name: '标准配置', food: 50, water: 50, medicine: 15, tools: 3, capacity: 'medium', description: '平衡型补给方案' },
      { id: 3, name: '重装远征', food: 100, water: 100, medicine: 30, tools: 8, capacity: 'heavy', description: '适合长期深入探索' }
    ],

    expeditionTeams: [
      {
        id: 1,
        name: '先锋小队',
        members: [1, 2],
        routeId: 1,
        supplyId: 1,
        status: 'draft',
        progress: 0,
        currentEvent: null,
        eventsLog: [],
        rewards: { food: 0, water: 0, wood: 0, stone: 0, ore: 0, gem: 0 },
        createTime: '2024-01-15 08:00',
        startTime: null,
        endTime: null,
        approvalStatus: 'pending'
      }
    ],

    currentExpedition: null,
    eventPool: {
      positive: [
        { id: 'p1', name: '发现资源点', description: '队伍发现了一处丰富的资源点', effect: { food: 20, wood: 15 }, type: 'positive' },
        { id: 'p2', name: '找到捷径', description: '发现了一条捷径，节省了大量时间', effect: { timeBonus: 1 }, type: 'positive' },
        { id: 'p3', name: '友善部落', description: '遇到了友善的原住民，获得了补给', effect: { food: 30, medicine: 10 }, type: 'positive' },
        { id: 'p4', name: '意外收获', description: '在路边发现了前人遗留的物资', effect: { tools: 2, gem: 3 }, type: 'positive' },
        { id: 'p5', name: '士气高涨', description: '队员们状态极佳，效率提升', effect: { stamina: 20 }, type: 'positive' }
      ],
      negative: [
        { id: 'n1', name: '遭遇野兽', description: '队伍遭遇了野兽袭击', effect: { health: -20, food: -10 }, type: 'negative' },
        { id: 'n2', name: '迷失方向', description: '队伍迷失了方向，消耗了额外补给', effect: { food: -15, water: -15, timeBonus: -1 }, type: 'negative' },
        { id: 'n3', name: '恶劣天气', description: '突然的恶劣天气延缓了行程', effect: { stamina: -15, timeBonus: -1 }, type: 'negative' },
        { id: 'n4', name: '队员受伤', description: '一名队员不慎受伤', effect: { health: -30, medicine: -5 }, type: 'negative' },
        { id: 'n5', name: '装备损坏', description: '部分装备在途中损坏', effect: { tools: -2 }, type: 'negative' }
      ],
      neutral: [
        { id: 'm1', name: '休息补给', description: '队伍找到安全地点休息', effect: { stamina: 10 }, type: 'neutral' },
        { id: 'm2', name: '岔路抉择', description: '前方出现岔路，需要做出选择', effect: {}, type: 'neutral' },
        { id: 'm3', name: '未知踪迹', description: '发现了神秘的踪迹', effect: {}, type: 'neutral' }
      ]
    },

    campStats: {
      totalExpeditions: 12,
      successfulExpeditions: 10,
      failedExpeditions: 2,
      totalDistance: 156,
      totalRewards: {
        food: 580,
        water: 320,
        wood: 420,
        stone: 280,
        ore: 85,
        gem: 12,
        artifact: 1
      },
      bestTeam: '先锋小队',
      bestRoute: '东部森林'
    }
  }),

  getters: {
    getMemberById: (state) => (id) => {
      return state.members.find(m => m.id === id);
    },

    getRouteById: (state) => (id) => {
      return state.routes.find(r => r.id === id);
    },

    getSupplyPlanById: (state) => (id) => {
      return state.supplyPlans.find(s => s.id === id);
    },

    getTeamById: (state) => (id) => {
      return state.expeditionTeams.find(t => t.id === id);
    },

    availableMembers: (state) => {
      return state.members.filter(m => m.status === 'idle');
    },

    activeExpeditions: (state) => {
      return state.expeditionTeams.filter(t => t.status === 'ongoing');
    },

    draftExpeditions: (state) => {
      return state.expeditionTeams.filter(t => t.status === 'draft');
    },

    completedExpeditions: (state) => {
      return state.expeditionTeams.filter(t => t.status === 'completed' || t.status === 'failed');
    },

    pendingApproval: (state) => {
      return state.expeditionTeams.filter(t => t.approvalStatus === 'pending' && t.status === 'draft');
    }
  },

  actions: {
    createExpeditionTeam(teamData) {
      const newTeam = {
        id: Date.now(),
        name: teamData.name || '远征小队',
        members: teamData.members || [],
        routeId: teamData.routeId || null,
        supplyId: teamData.supplyId || null,
        status: 'draft',
        progress: 0,
        currentEvent: null,
        eventsLog: [],
        rewards: { food: 0, water: 0, wood: 0, stone: 0, ore: 0, gem: 0 },
        createTime: new Date().toLocaleString('zh-CN'),
        startTime: null,
        endTime: null,
        approvalStatus: 'pending'
      };
      this.expeditionTeams.unshift(newTeam);
      return newTeam;
    },

    updateExpeditionTeam(teamId, updates) {
      const index = this.expeditionTeams.findIndex(t => t.id === teamId);
      if (index !== -1) {
        this.expeditionTeams[index] = { ...this.expeditionTeams[index], ...updates };
      }
    },

    deleteExpeditionTeam(teamId) {
      this.expeditionTeams = this.expeditionTeams.filter(t => t.id !== teamId);
    },

    submitForApproval(teamId) {
      const team = this.expeditionTeams.find(t => t.id === teamId);
      if (team) {
        team.approvalStatus = 'pending';
        team.status = 'draft';
      }
    },

    approveExpedition(teamId) {
      const team = this.expeditionTeams.find(t => t.id === teamId);
      if (team) {
        team.approvalStatus = 'approved';
      }
    },

    rejectExpedition(teamId, reason) {
      const team = this.expeditionTeams.find(t => t.id === teamId);
      if (team) {
        team.approvalStatus = 'rejected';
        team.rejectReason = reason;
      }
    },

    startExpedition(teamId) {
      const team = this.expeditionTeams.find(t => t.id === teamId);
      if (team && team.approvalStatus === 'approved') {
        team.status = 'ongoing';
        team.startTime = new Date().toLocaleString('zh-CN');
        team.progress = 0;
        team.members.forEach(memberId => {
          const member = this.members.find(m => m.id === memberId);
          if (member) {
            member.status = 'expedition';
          }
        });
      }
    },

    triggerRandomEvent(teamId) {
      const team = this.expeditionTeams.find(t => t.id === teamId);
      if (!team || team.status !== 'ongoing') return null;

      const rand = Math.random();
      let eventType;
      if (rand < 0.35) {
        eventType = 'positive';
      } else if (rand < 0.65) {
        eventType = 'negative';
      } else {
        eventType = 'neutral';
      }

      const eventPool = this.eventPool[eventType];
      const event = { ...eventPool[Math.floor(Math.random() * eventPool.length)] };
      event.triggerTime = new Date().toLocaleString('zh-CN');

      team.currentEvent = event;
      team.eventsLog.push(event);

      if (event.effect) {
        if (event.effect.food) team.rewards.food += event.effect.food;
        if (event.effect.water) team.rewards.water += event.effect.water;
        if (event.effect.wood) team.rewards.wood += event.effect.wood;
        if (event.effect.stone) team.rewards.stone += event.effect.stone;
        if (event.effect.ore) team.rewards.ore += event.effect.ore;
        if (event.effect.gem) team.rewards.gem += event.effect.gem;

        if (event.effect.health || event.effect.stamina) {
          team.members.forEach(memberId => {
            const member = this.members.find(m => m.id === memberId);
            if (member) {
              if (event.effect.health) {
                member.health = Math.max(0, Math.min(100, member.health + event.effect.health));
              }
              if (event.effect.stamina) {
                member.stamina = Math.max(0, Math.min(100, member.stamina + event.effect.stamina));
              }
            }
          });
        }
      }

      return event;
    },

    advanceProgress(teamId, amount = 10) {
      const team = this.expeditionTeams.find(t => t.id === teamId);
      if (!team || team.status !== 'ongoing') return;

      team.progress = Math.min(100, team.progress + amount);

      if (team.progress >= 100) {
        this.completeExpedition(teamId);
      }
    },

    completeExpedition(teamId) {
      const team = this.expeditionTeams.find(t => t.id === teamId);
      if (!team) return;

      const route = this.routes.find(r => r.id === team.routeId);
      if (route) {
        Object.keys(route.rewards).forEach(key => {
          if (team.rewards[key] !== undefined) {
            team.rewards[key] += route.rewards[key];
          } else {
            team.rewards[key] = route.rewards[key];
          }
        });
      }

      team.status = 'completed';
      team.endTime = new Date().toLocaleString('zh-CN');

      team.members.forEach(memberId => {
        const member = this.members.find(m => m.id === memberId);
        if (member) {
          member.status = 'idle';
          member.level += 0.5;
        }
      });

      this.campStats.totalExpeditions += 1;
      this.campStats.successfulExpeditions += 1;
      if (route) {
        this.campStats.totalDistance += route.distance;
      }

      Object.keys(team.rewards).forEach(key => {
        if (this.campStats.totalRewards[key] !== undefined) {
          this.campStats.totalRewards[key] += team.rewards[key];
        }
      });
    },

    failExpedition(teamId, reason) {
      const team = this.expeditionTeams.find(t => t.id === teamId);
      if (!team) return;

      team.status = 'failed';
      team.failReason = reason;
      team.endTime = new Date().toLocaleString('zh-CN');

      team.members.forEach(memberId => {
        const member = this.members.find(m => m.id === memberId);
        if (member) {
          member.status = 'idle';
          member.health = Math.max(20, member.health - 30);
        }
      });

      this.campStats.totalExpeditions += 1;
      this.campStats.failedExpeditions += 1;
    },

    addExpeditionReward(teamId, rewards) {
      const team = this.expeditionTeams.find(t => t.id === teamId);
      if (team) {
        Object.keys(rewards).forEach(key => {
          if (team.rewards[key] !== undefined) {
            team.rewards[key] += rewards[key];
          } else {
            team.rewards[key] = rewards[key];
          }
        });
      }
    },

    clearEvent(teamId) {
      const team = this.expeditionTeams.find(t => t.id === teamId);
      if (team) {
        team.currentEvent = null;
      }
    },

    addMember(memberData) {
      const newMember = {
        id: Date.now(),
        ...memberData,
        health: 100,
        stamina: 100,
        level: 1,
        status: 'idle'
      };
      this.members.push(newMember);
      return newMember;
    },

    updateMember(memberId, updates) {
      const index = this.members.findIndex(m => m.id === memberId);
      if (index !== -1) {
        this.members[index] = { ...this.members[index], ...updates };
      }
    }
  }
});
