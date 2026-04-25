import { PrismaClient } from '@prisma/client'
import bcrypt from 'bcryptjs'
import { addMonths, subMonths, addDays, subDays, format } from 'date-fns'

const prisma = new PrismaClient()

async function main() {
  console.log('🌱 Seeding database...')

  // ── Users ──────────────────────────────────────────────────────────────────
  const adminHash = await bcrypt.hash('Admin123!', 12)
  const staffHash = await bcrypt.hash('Staff123!', 12)

  const admin = await prisma.user.upsert({
    where: { username: 'admin' },
    update: {},
    create: {
      name: 'Abdullah Albaity',
      email: 'admin@albaity.sa',
      username: 'admin',
      passwordHash: adminHash,
      role: 'ADMIN',
      phone: '+966501234567',
    },
  })

  const staff = await prisma.user.upsert({
    where: { username: 'staff' },
    update: {},
    create: {
      name: 'Khalid Al-Rashidi',
      email: 'staff@albaity.sa',
      username: 'staff',
      passwordHash: staffHash,
      role: 'STAFF',
      phone: '+966507654321',
    },
  })

  // ── Maintenance Categories ─────────────────────────────────────────────────
  const categories = await Promise.all([
    prisma.maintenanceCategory.upsert({ where: { name: 'Plumbing' }, update: {}, create: { name: 'Plumbing', description: 'Water pipes, drainage, fixtures', color: '#3b82f6' } }),
    prisma.maintenanceCategory.upsert({ where: { name: 'Electrical' }, update: {}, create: { name: 'Electrical', description: 'Wiring, outlets, lighting, panels', color: '#f59e0b' } }),
    prisma.maintenanceCategory.upsert({ where: { name: 'HVAC' }, update: {}, create: { name: 'HVAC', description: 'Heating, cooling, ventilation', color: '#06b6d4' } }),
    prisma.maintenanceCategory.upsert({ where: { name: 'Civil' }, update: {}, create: { name: 'Civil', description: 'Structure, walls, flooring, painting', color: '#8b5cf6' } }),
    prisma.maintenanceCategory.upsert({ where: { name: 'General' }, update: {}, create: { name: 'General', description: 'Cleaning, pest control, landscaping', color: '#10b981' } }),
    prisma.maintenanceCategory.upsert({ where: { name: 'Elevator' }, update: {}, create: { name: 'Elevator', description: 'Elevator maintenance and inspection', color: '#ec4899' } }),
    prisma.maintenanceCategory.upsert({ where: { name: 'Security' }, update: {}, create: { name: 'Security', description: 'Cameras, access control, alarms', color: '#ef4444' } }),
  ])

  const [plumbing, electrical, hvac, civil, general, elevator] = categories

  // ── Stakeholders ───────────────────────────────────────────────────────────
  const stakeholder1 = await prisma.stakeholder.upsert({
    where: { id: 'sh-001' },
    update: {},
    create: {
      id: 'sh-001',
      name: 'Abdullah Mohammed Albaity',
      email: 'abdullah@albaity.sa',
      phone: '+966501234567',
      nationalId: '1012345678',
      bankName: 'Al Rajhi Bank',
      bankAccount: '1234567890',
      ibanNumber: 'SA4420000001234567890123',
    },
  })

  const stakeholder2 = await prisma.stakeholder.upsert({
    where: { id: 'sh-002' },
    update: {},
    create: {
      id: 'sh-002',
      name: 'Fatima Abdullah Albaity',
      email: 'fatima@albaity.sa',
      phone: '+966502345678',
      nationalId: '1023456789',
      bankName: 'Saudi National Bank',
      bankAccount: '9876543210',
      ibanNumber: 'SA4410000009876543210987',
    },
  })

  const stakeholder3 = await prisma.stakeholder.upsert({
    where: { id: 'sh-003' },
    update: {},
    create: {
      id: 'sh-003',
      name: 'Omar Khalid Albaity',
      email: 'omar@albaity.sa',
      phone: '+966503456789',
      nationalId: '1034567890',
      bankName: 'Riyad Bank',
      bankAccount: '5555666677',
      ibanNumber: 'SA4430000005555666677123',
    },
  })

  // ── Property 1: Albaity Residence Tower ───────────────────────────────────
  const property1 = await prisma.property.upsert({
    where: { id: 'prop-001' },
    update: {},
    create: {
      id: 'prop-001',
      name: 'Albaity Residence Tower',
      description: 'A premium residential tower with modern amenities in the heart of Riyadh',
      address: 'King Fahd Road, Al Olaya',
      city: 'Riyadh',
      district: 'Al Olaya',
      locationUrl: 'https://maps.google.com',
      status: 'ACTIVE',
      propertyType: 'Residential',
      totalUnits: 12,
      yearBuilt: 2015,
      notes: 'Well-maintained building with elevator, parking, and 24/7 security',
    },
  })

  // ── Property 2: Albaity Commercial Centre ─────────────────────────────────
  const property2 = await prisma.property.upsert({
    where: { id: 'prop-002' },
    update: {},
    create: {
      id: 'prop-002',
      name: 'Albaity Commercial Centre',
      description: 'Mixed-use commercial and retail spaces in prime Jeddah location',
      address: 'Prince Mohammed Bin Abdulaziz St',
      city: 'Jeddah',
      district: 'Al Hamra',
      locationUrl: 'https://maps.google.com',
      status: 'ACTIVE',
      propertyType: 'Commercial',
      totalUnits: 8,
      yearBuilt: 2018,
    },
  })

  // ── Property 3: Albaity Garden Villas ─────────────────────────────────────
  const property3 = await prisma.property.upsert({
    where: { id: 'prop-003' },
    update: {},
    create: {
      id: 'prop-003',
      name: 'Albaity Garden Villas',
      description: 'Luxury standalone villas with private gardens in a gated community',
      address: 'Al Nakheel District',
      city: 'Riyadh',
      district: 'Al Nakheel',
      status: 'ACTIVE',
      propertyType: 'Villa',
      totalUnits: 4,
      yearBuilt: 2020,
    },
  })

  // ── Stakeholder Shares ─────────────────────────────────────────────────────
  await prisma.stakeholderShare.upsert({ where: { stakeholderId_propertyId: { stakeholderId: stakeholder1.id, propertyId: property1.id } }, update: {}, create: { stakeholderId: stakeholder1.id, propertyId: property1.id, percentage: 60 } })
  await prisma.stakeholderShare.upsert({ where: { stakeholderId_propertyId: { stakeholderId: stakeholder2.id, propertyId: property1.id } }, update: {}, create: { stakeholderId: stakeholder2.id, propertyId: property1.id, percentage: 40 } })

  await prisma.stakeholderShare.upsert({ where: { stakeholderId_propertyId: { stakeholderId: stakeholder1.id, propertyId: property2.id } }, update: {}, create: { stakeholderId: stakeholder1.id, propertyId: property2.id, percentage: 50 } })
  await prisma.stakeholderShare.upsert({ where: { stakeholderId_propertyId: { stakeholderId: stakeholder3.id, propertyId: property2.id } }, update: {}, create: { stakeholderId: stakeholder3.id, propertyId: property2.id, percentage: 50 } })

  await prisma.stakeholderShare.upsert({ where: { stakeholderId_propertyId: { stakeholderId: stakeholder1.id, propertyId: property3.id } }, update: {}, create: { stakeholderId: stakeholder1.id, propertyId: property3.id, percentage: 100 } })

  // ── Units – Property 1 ────────────────────────────────────────────────────
  const p1units = await Promise.all([
    prisma.unit.upsert({ where: { propertyId_unitNumber: { propertyId: property1.id, unitNumber: '101' } }, update: {}, create: { id: 'u-101', propertyId: property1.id, unitNumber: '101', floor: 1, area: 120, bedrooms: 2, bathrooms: 2, unitType: 'Apartment', status: 'OCCUPIED', rentAmount: 3500 } }),
    prisma.unit.upsert({ where: { propertyId_unitNumber: { propertyId: property1.id, unitNumber: '102' } }, update: {}, create: { id: 'u-102', propertyId: property1.id, unitNumber: '102', floor: 1, area: 95, bedrooms: 1, bathrooms: 1, unitType: 'Apartment', status: 'OCCUPIED', rentAmount: 2800 } }),
    prisma.unit.upsert({ where: { propertyId_unitNumber: { propertyId: property1.id, unitNumber: '201' } }, update: {}, create: { id: 'u-201', propertyId: property1.id, unitNumber: '201', floor: 2, area: 150, bedrooms: 3, bathrooms: 2, unitType: 'Apartment', status: 'OCCUPIED', rentAmount: 4500 } }),
    prisma.unit.upsert({ where: { propertyId_unitNumber: { propertyId: property1.id, unitNumber: '202' } }, update: {}, create: { id: 'u-202', propertyId: property1.id, unitNumber: '202', floor: 2, area: 120, bedrooms: 2, bathrooms: 2, unitType: 'Apartment', status: 'VACANT', rentAmount: 3500 } }),
    prisma.unit.upsert({ where: { propertyId_unitNumber: { propertyId: property1.id, unitNumber: '301' } }, update: {}, create: { id: 'u-301', propertyId: property1.id, unitNumber: '301', floor: 3, area: 180, bedrooms: 3, bathrooms: 3, unitType: 'Penthouse', status: 'OCCUPIED', rentAmount: 6000 } }),
    prisma.unit.upsert({ where: { propertyId_unitNumber: { propertyId: property1.id, unitNumber: '302' } }, update: {}, create: { id: 'u-302', propertyId: property1.id, unitNumber: '302', floor: 3, area: 95, bedrooms: 1, bathrooms: 1, unitType: 'Apartment', status: 'UNDER_MAINTENANCE', rentAmount: 2800 } }),
  ])

  // ── Units – Property 2 ────────────────────────────────────────────────────
  const p2units = await Promise.all([
    prisma.unit.upsert({ where: { propertyId_unitNumber: { propertyId: property2.id, unitNumber: 'G01' } }, update: {}, create: { id: 'u-g01', propertyId: property2.id, unitNumber: 'G01', floor: 0, area: 200, unitType: 'Retail', status: 'OCCUPIED', rentAmount: 8000 } }),
    prisma.unit.upsert({ where: { propertyId_unitNumber: { propertyId: property2.id, unitNumber: 'G02' } }, update: {}, create: { id: 'u-g02', propertyId: property2.id, unitNumber: 'G02', floor: 0, area: 150, unitType: 'Retail', status: 'VACANT', rentAmount: 6000 } }),
    prisma.unit.upsert({ where: { propertyId_unitNumber: { propertyId: property2.id, unitNumber: '101' } }, update: {}, create: { id: 'u-c101', propertyId: property2.id, unitNumber: '101', floor: 1, area: 80, unitType: 'Office', status: 'OCCUPIED', rentAmount: 4000 } }),
    prisma.unit.upsert({ where: { propertyId_unitNumber: { propertyId: property2.id, unitNumber: '102' } }, update: {}, create: { id: 'u-c102', propertyId: property2.id, unitNumber: '102', floor: 1, area: 80, unitType: 'Office', status: 'OCCUPIED', rentAmount: 4000 } }),
  ])

  // ── Units – Property 3 ────────────────────────────────────────────────────
  const p3units = await Promise.all([
    prisma.unit.upsert({ where: { propertyId_unitNumber: { propertyId: property3.id, unitNumber: 'V1' } }, update: {}, create: { id: 'u-v1', propertyId: property3.id, unitNumber: 'V1', area: 450, bedrooms: 5, bathrooms: 4, unitType: 'Villa', status: 'OCCUPIED', rentAmount: 15000 } }),
    prisma.unit.upsert({ where: { propertyId_unitNumber: { propertyId: property3.id, unitNumber: 'V2' } }, update: {}, create: { id: 'u-v2', propertyId: property3.id, unitNumber: 'V2', area: 420, bedrooms: 5, bathrooms: 4, unitType: 'Villa', status: 'VACANT', rentAmount: 14000 } }),
  ])

  const [u101, u102, u201, u202, u301, u302] = p1units
  const [uG01, uG02, uC101, uC102] = p2units
  const [uV1, uV2] = p3units

  // ── Tenant Users & Tenants ─────────────────────────────────────────────────
  async function createTenantWithUser(data: {
    id: string; nationalId: string; name: string; email: string; phone: string;
    unitId: string; moveInDate: Date;
  }) {
    const tempHash = await bcrypt.hash('Tenant123!', 12)
    const user = await prisma.user.upsert({
      where: { username: data.nationalId },
      update: {},
      create: {
        name: data.name,
        email: data.email,
        username: data.nationalId,
        passwordHash: tempHash,
        role: 'TENANT',
        mustChangePassword: false,
        phone: data.phone,
      },
    })
    return prisma.tenant.upsert({
      where: { nationalId: data.nationalId },
      update: {},
      create: {
        id: data.id,
        userId: user.id,
        unitId: data.unitId,
        name: data.name,
        nationalId: data.nationalId,
        phone: data.phone,
        email: data.email,
        moveInDate: data.moveInDate,
        isActive: true,
      },
    })
  }

  const tenant1 = await createTenantWithUser({ id: 't-001', nationalId: '1111111111', name: 'Saad Nasser Al-Qahtani', email: 'saad@email.com', phone: '+966511111111', unitId: u101.id, moveInDate: subMonths(new Date(), 14) })
  const tenant2 = await createTenantWithUser({ id: 't-002', nationalId: '2222222222', name: 'Hana Yusuf Al-Zahrani', email: 'hana@email.com', phone: '+966522222222', unitId: u102.id, moveInDate: subMonths(new Date(), 8) })
  const tenant3 = await createTenantWithUser({ id: 't-003', nationalId: '3333333333', name: 'Tariq Ibrahim Al-Dosari', email: 'tariq@email.com', phone: '+966533333333', unitId: u201.id, moveInDate: subMonths(new Date(), 20) })
  const tenant4 = await createTenantWithUser({ id: 't-004', nationalId: '4444444444', name: 'Maryam Khalid Al-Shammari', email: 'maryam@email.com', phone: '+966544444444', unitId: u301.id, moveInDate: subMonths(new Date(), 6) })
  const tenant5 = await createTenantWithUser({ id: 't-005', nationalId: '5555555555', name: 'Faisal Ahmed Al-Ghamdi', email: 'faisal@email.com', phone: '+966555555555', unitId: uG01.id, moveInDate: subMonths(new Date(), 24) })
  const tenant6 = await createTenantWithUser({ id: 't-006', nationalId: '6666666666', name: 'Nora Abdullah Al-Otaibi', email: 'nora@email.com', phone: '+966566666666', unitId: uC101.id, moveInDate: subMonths(new Date(), 12) })
  const tenant7 = await createTenantWithUser({ id: 't-007', nationalId: '7777777777', name: 'Waleed Sultan Al-Harbi', email: 'waleed@email.com', phone: '+966577777777', unitId: uC102.id, moveInDate: subMonths(new Date(), 10) })
  const tenant8 = await createTenantWithUser({ id: 't-008', nationalId: '8888888888', name: 'Reem Mohammed Al-Anazi', email: 'reem@email.com', phone: '+966588888888', unitId: uV1.id, moveInDate: subMonths(new Date(), 5) })

  // ── Contracts ──────────────────────────────────────────────────────────────
  async function createContract(tenantId: string, unitId: string, rentAmount: number, months: number, depositAmount: number) {
    const startDate = subMonths(new Date(), months)
    const endDate = addMonths(startDate, 12)
    return prisma.contract.create({
      data: {
        tenantId, unitId,
        startDate, endDate, rentAmount, depositAmount,
        paymentSchedule: 'Monthly',
        isActive: true,
        ejarContractNo: `EJAR-${Math.floor(Math.random() * 900000 + 100000)}`,
      },
    })
  }

  const contract1 = await createContract(tenant1.id, u101.id, 3500, 14, 3500)
  const contract2 = await createContract(tenant2.id, u102.id, 2800, 8, 2800)
  const contract3 = await createContract(tenant3.id, u201.id, 4500, 20, 9000)
  const contract4 = await createContract(tenant4.id, u301.id, 6000, 6, 6000)
  const contract5 = await createContract(tenant5.id, uG01.id, 8000, 24, 16000)
  const contract6 = await createContract(tenant6.id, uC101.id, 4000, 12, 4000)
  const contract7 = await createContract(tenant7.id, uC102.id, 4000, 10, 4000)
  const contract8 = await createContract(tenant8.id, uV1.id, 15000, 5, 15000)

  // ── Payments ───────────────────────────────────────────────────────────────
  async function createPayments(tenant: { id: string }, unit: { id: string }, property: { id: string }, contract: { id: string }, rentAmount: number, monthsBack: number) {
    const payments = []
    for (let i = monthsBack; i >= 0; i--) {
      const dueDate = subMonths(new Date(), i)
      dueDate.setDate(1)
      let status: 'PAID' | 'OVERDUE' | 'PENDING' = 'PAID'
      let paidDate: Date | null = addDays(dueDate, Math.floor(Math.random() * 5))
      if (i === 0) { status = 'PENDING'; paidDate = null }
      else if (i === 1 && Math.random() > 0.7) { status = 'OVERDUE'; paidDate = null }

      payments.push(prisma.payment.create({
        data: {
          tenantId: tenant.id,
          unitId: unit.id,
          propertyId: property.id,
          contractId: contract.id,
          amount: rentAmount,
          period: format(dueDate, 'MMMM yyyy'),
          dueDate,
          paidDate,
          status,
          paymentMethod: paidDate ? ['Bank Transfer', 'Online', 'Cheque'][Math.floor(Math.random() * 3)] : undefined,
          referenceNo: paidDate ? `PAY-${Date.now()}-${Math.random().toString(36).slice(2, 6).toUpperCase()}` : undefined,
        },
      }))
    }
    return Promise.all(payments)
  }

  await createPayments(tenant1, u101, property1, contract1, 3500, 6)
  await createPayments(tenant2, u102, property1, contract2, 2800, 6)
  await createPayments(tenant3, u201, property1, contract3, 4500, 6)
  await createPayments(tenant4, u301, property1, contract4, 6000, 4)
  await createPayments(tenant5, uG01, property2, contract5, 8000, 6)
  await createPayments(tenant6, uC101, property2, contract6, 4000, 6)
  await createPayments(tenant7, uC102, property2, contract7, 4000, 5)
  await createPayments(tenant8, uV1, property3, contract8, 15000, 4)

  // ── Maintenance Requests ───────────────────────────────────────────────────
  const maintenanceData = [
    { propertyId: property1.id, unitId: u101.id, tenantId: tenant1.id, categoryId: plumbing.id, title: 'Kitchen sink leak', description: 'Water leaking under kitchen sink cabinet', priority: 'HIGH', status: 'COMPLETED', actualCost: 450, vendorName: 'Al-Rashidi Plumbing', completedDate: subDays(new Date(), 10) },
    { propertyId: property1.id, unitId: u102.id, tenantId: tenant2.id, categoryId: electrical.id, title: 'Bedroom outlet not working', description: 'Two outlets in master bedroom have no power', priority: 'MEDIUM', status: 'IN_PROGRESS', estimatedCost: 300, vendorName: 'Bright Electrical Services' },
    { propertyId: property1.id, unitId: u201.id, tenantId: tenant3.id, categoryId: hvac.id, title: 'AC not cooling properly', description: 'Living room AC unit blowing warm air', priority: 'HIGH', status: 'ASSIGNED', estimatedCost: 800, vendorName: 'CoolTech HVAC' },
    { propertyId: property1.id, unitId: u301.id, tenantId: tenant4.id, categoryId: civil.id, title: 'Wall crack in hallway', description: 'Hairline crack appeared on hallway wall after last tremor', priority: 'LOW', status: 'NEW' },
    { propertyId: property1.id, categoryId: general.id, title: 'Common area cleaning', description: 'Monthly deep clean of lobby, corridors, and stairwells', priority: 'LOW', status: 'COMPLETED', actualCost: 600, completedDate: subDays(new Date(), 5) },
    { propertyId: property2.id, unitId: uG01.id, tenantId: tenant5.id, categoryId: electrical.id, title: 'Storefront lighting flickering', description: 'Main display area LED strips flickering intermittently', priority: 'MEDIUM', status: 'IN_PROGRESS', estimatedCost: 1200 },
    { propertyId: property2.id, unitId: uC101.id, tenantId: tenant6.id, categoryId: plumbing.id, title: 'Bathroom tap dripping', description: 'Cold water tap constantly dripping', priority: 'LOW', status: 'COMPLETED', actualCost: 180, vendorName: 'Quick Fix Plumbers', completedDate: subDays(new Date(), 20) },
    { propertyId: property3.id, unitId: uV1.id, tenantId: tenant8.id, categoryId: civil.id, title: 'Garden fence repair', description: 'Section of boundary fence damaged by strong winds', priority: 'MEDIUM', status: 'ASSIGNED', estimatedCost: 2500, vendorName: 'Al-Binaa Construction' },
  ]

  for (const m of maintenanceData) {
    await prisma.maintenanceRequest.create({
      data: {
        propertyId: m.propertyId,
        unitId: (m as any).unitId,
        tenantId: (m as any).tenantId,
        categoryId: m.categoryId,
        createdById: admin.id,
        assignedToId: m.status !== 'NEW' ? staff.id : undefined,
        title: m.title,
        description: m.description,
        priority: m.priority as any,
        status: m.status as any,
        estimatedCost: (m as any).estimatedCost,
        actualCost: (m as any).actualCost,
        vendorName: (m as any).vendorName,
        completedDate: (m as any).completedDate,
      },
    })
  }

  // ── Preventive Maintenance Schedules ──────────────────────────────────────
  const preventiveSchedules = [
    { propertyId: property1.id, title: 'Elevator Annual Inspection', description: 'Full safety inspection and maintenance of all elevator systems', frequency: 'yearly', nextDueDate: addMonths(new Date(), 2), lastDoneDate: subMonths(new Date(), 10), estimatedCost: 3500, vendorName: 'Otis Elevator Services' },
    { propertyId: property1.id, title: 'Fire Safety System Check', description: 'Test all fire alarms, sprinklers, and emergency exits', frequency: 'quarterly', nextDueDate: addMonths(new Date(), 1), lastDoneDate: subMonths(new Date(), 2), estimatedCost: 1200, vendorName: 'SafeGuard Systems' },
    { propertyId: property1.id, title: 'Water Tank Cleaning', description: 'Clean and disinfect all rooftop water storage tanks', frequency: 'biannually', nextDueDate: addMonths(new Date(), 3), lastDoneDate: subMonths(new Date(), 3), estimatedCost: 800, vendorName: 'AquaClean Services' },
    { propertyId: property1.id, title: 'HVAC Filters Replacement', description: 'Replace all central air conditioning filters', frequency: 'monthly', nextDueDate: addDays(new Date(), 5), estimatedCost: 250 },
    { propertyId: property2.id, title: 'Generator Maintenance', description: 'Test and service backup generator', frequency: 'monthly', nextDueDate: addDays(new Date(), 15), lastDoneDate: subDays(new Date(), 15), estimatedCost: 600, vendorName: 'Power Systems Ltd' },
    { propertyId: property3.id, title: 'Garden Landscaping', description: 'Monthly garden trimming, fertilizing, and irrigation check', frequency: 'monthly', nextDueDate: addDays(new Date(), 8), lastDoneDate: subDays(new Date(), 22), estimatedCost: 1500, vendorName: 'Green Thumb Gardens' },
  ]

  for (const sched of preventiveSchedules) {
    await prisma.preventiveMaintenanceSchedule.create({ data: sched as any })
  }

  // ── Reminders ─────────────────────────────────────────────────────────────
  await prisma.reminder.create({ data: { contractId: contract1.id, daysBeforeDue: 3, isRepeating: true, repeatRule: 'monthly', status: 'ACTIVE' } })
  await prisma.reminder.create({ data: { contractId: contract2.id, daysBeforeDue: 5, isRepeating: true, repeatRule: 'monthly', status: 'ACTIVE' } })
  await prisma.reminder.create({ data: { contractId: contract4.id, daysBeforeDue: 7, isRepeating: true, repeatRule: 'monthly', status: 'ACTIVE' } })
  await prisma.reminder.create({ data: { contractId: contract8.id, daysBeforeDue: 3, isRepeating: true, repeatRule: 'monthly', status: 'ACTIVE' } })

  // ── Profit Distribution (historical example) ──────────────────────────────
  const distStart = subMonths(new Date(), 3)
  distStart.setDate(1)
  const distEnd = subMonths(new Date(), 1)
  distEnd.setDate(28)

  const distribution = await prisma.profitDistribution.create({
    data: {
      propertyId: property1.id,
      periodStart: distStart,
      periodEnd: distEnd,
      totalIncome: 42000,
      totalExpenses: 3200,
      netProfit: 38800,
      frequency: 'Quarterly',
      status: 'RELEASED',
      releasedAt: subMonths(new Date(), 0),
    },
  })

  await prisma.distributionReceipt.create({ data: { distributionId: distribution.id, stakeholderId: stakeholder1.id, sharePercentage: 60, shareAmount: 23280, isPaid: true, paidAt: new Date(), referenceNo: 'DIST-001-A' } })
  await prisma.distributionReceipt.create({ data: { distributionId: distribution.id, stakeholderId: stakeholder2.id, sharePercentage: 40, shareAmount: 15520, isPaid: true, paidAt: new Date(), referenceNo: 'DIST-001-B' } })

  // ── Audit Logs ────────────────────────────────────────────────────────────
  await prisma.auditLog.createMany({
    data: [
      { userId: admin.id, action: 'LOGIN', entity: 'User', entityId: admin.id, details: 'Admin login' },
      { userId: admin.id, action: 'CREATE', entity: 'Property', entityId: property1.id, details: `Created property: ${property1.name}` },
      { userId: admin.id, action: 'CREATE', entity: 'Property', entityId: property2.id, details: `Created property: ${property2.name}` },
      { userId: admin.id, action: 'CREATE', entity: 'Tenant', entityId: tenant1.id, details: `Added tenant: ${tenant1.name}` },
      { userId: admin.id, action: 'PAYMENT_ADDED', entity: 'Payment', details: 'Bulk payments created for Q1' },
      { userId: admin.id, action: 'DISTRIBUTION_RELEASED', entity: 'ProfitDistribution', entityId: distribution.id, details: 'Q1 distribution released to stakeholders' },
      { userId: staff.id, action: 'LOGIN', entity: 'User', entityId: staff.id, details: 'Staff login' },
      { userId: staff.id, action: 'UPDATE', entity: 'MaintenanceRequest', details: 'Updated maintenance status to IN_PROGRESS' },
    ],
  })

  // ── Backup Setting ─────────────────────────────────────────────────────────
  await prisma.backupSetting.upsert({
    where: { id: 'backup-settings-1' },
    update: {},
    create: { id: 'backup-settings-1', frequency: 'weekly', isEnabled: true },
  })

  console.log('✅ Database seeded successfully!')
  console.log('')
  console.log('📌 Demo credentials:')
  console.log('   Admin  — username: admin    | password: Admin123!')
  console.log('   Staff  — username: staff    | password: Staff123!')
  console.log('   Tenant — username: 1111111111 | password: Tenant123!')
}

main()
  .catch((e) => { console.error('❌ Seed failed:', e); process.exit(1) })
  .finally(() => prisma.$disconnect())
