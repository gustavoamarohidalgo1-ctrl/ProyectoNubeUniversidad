package edu.utp.g1.cineplanetlima.ui.screens

import androidx.compose.animation.AnimatedVisibility
import androidx.compose.foundation.BorderStroke
import androidx.compose.foundation.background
import androidx.compose.foundation.border
import androidx.compose.foundation.clickable
import androidx.compose.foundation.layout.Arrangement
import androidx.compose.foundation.layout.Box
import androidx.compose.foundation.layout.Column
import androidx.compose.foundation.layout.Row
import androidx.compose.foundation.layout.Spacer
import androidx.compose.foundation.layout.fillMaxSize
import androidx.compose.foundation.layout.fillMaxWidth
import androidx.compose.foundation.layout.height
import androidx.compose.foundation.layout.navigationBarsPadding
import androidx.compose.foundation.layout.padding
import androidx.compose.foundation.layout.size
import androidx.compose.foundation.layout.statusBarsPadding
import androidx.compose.foundation.layout.width
import androidx.compose.foundation.rememberScrollState
import androidx.compose.foundation.shape.CircleShape
import androidx.compose.foundation.shape.RoundedCornerShape
import androidx.compose.foundation.verticalScroll
import androidx.compose.material.icons.Icons
import androidx.compose.material.icons.outlined.AccountBalanceWallet
import androidx.compose.material.icons.outlined.ConfirmationNumber
import androidx.compose.material.icons.outlined.CreditCard
import androidx.compose.material.icons.outlined.EventSeat
import androidx.compose.material.icons.outlined.Fastfood
import androidx.compose.material.icons.outlined.Lock
import androidx.compose.material.icons.outlined.PhoneAndroid
import androidx.compose.material.icons.outlined.QrCode2
import androidx.compose.material.icons.outlined.Timer
import androidx.compose.material.icons.outlined.Tune
import androidx.compose.material.icons.outlined.WarningAmber
import androidx.compose.material.icons.rounded.CheckCircle
import androidx.compose.material.icons.rounded.Close
import androidx.compose.material.icons.rounded.KeyboardArrowDown
import androidx.compose.material.icons.rounded.KeyboardArrowUp
import androidx.compose.material3.Button
import androidx.compose.material3.ButtonDefaults
import androidx.compose.material3.CircularProgressIndicator
import androidx.compose.material3.HorizontalDivider
import androidx.compose.material3.Icon
import androidx.compose.material3.IconButton
import androidx.compose.material3.OutlinedButton
import androidx.compose.material3.OutlinedTextField
import androidx.compose.material3.RadioButton
import androidx.compose.material3.RadioButtonDefaults
import androidx.compose.material3.Surface
import androidx.compose.material3.Switch
import androidx.compose.material3.SwitchDefaults
import androidx.compose.material3.Text
import androidx.compose.runtime.Composable
import androidx.compose.runtime.LaunchedEffect
import androidx.compose.runtime.getValue
import androidx.compose.runtime.mutableIntStateOf
import androidx.compose.runtime.mutableStateOf
import androidx.compose.runtime.remember
import androidx.compose.runtime.setValue
import androidx.compose.ui.Alignment
import androidx.compose.ui.Modifier
import androidx.compose.ui.draw.clip
import androidx.compose.ui.graphics.Color
import androidx.compose.ui.graphics.vector.ImageVector
import androidx.compose.ui.text.font.FontFamily
import androidx.compose.ui.text.font.FontWeight
import androidx.compose.ui.unit.dp
import androidx.compose.ui.unit.sp
import edu.utp.g1.cineplanetlima.model.LabScenario
import edu.utp.g1.cineplanetlima.model.PaymentMethod
import edu.utp.g1.cineplanetlima.state.CineplanetViewModel
import edu.utp.g1.cineplanetlima.theme.CineplanetColors
import edu.utp.g1.cineplanetlima.theme.formatSoles
import edu.utp.g1.cineplanetlima.ui.components.CircularQuantityStepper
import edu.utp.g1.cineplanetlima.ui.components.GoogleWalletPassCard
import edu.utp.g1.cineplanetlima.ui.components.InteractiveSeatMap
import kotlinx.coroutines.delay

@Composable
fun BookingFlowScreen(
    vm: CineplanetViewModel,
    onClose: () -> Unit
) {
    val movie = vm.activeBookingMovie ?: return
    val showtime = vm.activeBookingShowtime ?: return

    var step by remember { mutableIntStateOf(0) } // 0=Butacas, 1=Entradas, 2=Dulcería, 3=Pago, 4=QR Confirmado
    var secondsLeft by remember { mutableIntStateOf(300) }
    var promoCodeInput by remember { mutableStateOf("") }
    var promoMessage by remember { mutableStateOf<String?>(null) }
    var promoOk by remember { mutableStateOf(false) }
    var showNetworkOptions by remember { mutableStateOf(false) }

    LaunchedEffect(step) {
        while (step < 4 && secondsLeft > 0) {
            delay(1000L)
            secondsLeft -= 1
        }
    }

    val mins = secondsLeft / 60
    val secs = secondsLeft % 60
    val timerText = String.format("%02d:%02d", mins, secs)

    Column(
        modifier = Modifier
            .fillMaxSize()
            .background(CineplanetColors.Canvas)
            .navigationBarsPadding()
    ) {
        // Header bar (X + Step Title + 05:00 timer + cart pill)
        Column(
            modifier = Modifier
                .fillMaxWidth()
                .background(CineplanetColors.White)
                .statusBarsPadding()
        ) {
            Row(
                modifier = Modifier
                    .fillMaxWidth()
                    .height(54.dp)
                    .padding(horizontal = 8.dp),
                verticalAlignment = Alignment.CenterVertically,
                horizontalArrangement = Arrangement.SpaceBetween
            ) {
                Row(verticalAlignment = Alignment.CenterVertically) {
                    IconButton(onClick = onClose) {
                        Icon(Icons.Rounded.Close, contentDescription = "Cerrar", tint = CineplanetColors.Navy)
                    }
                    Text(
                        text = when (step) {
                            0 -> "Butacas"
                            1 -> "Entradas"
                            2 -> "Dulcería"
                            3 -> "Pago"
                            else -> "Entrada Digital"
                        },
                        color = CineplanetColors.Navy,
                        fontSize = 18.sp,
                        fontWeight = FontWeight.ExtraBold
                    )
                }

                if (step < 4) {
                    Row(
                        verticalAlignment = Alignment.CenterVertically,
                        horizontalArrangement = Arrangement.spacedBy(8.dp),
                        modifier = Modifier.padding(end = 8.dp)
                    ) {
                        Row(
                            verticalAlignment = Alignment.CenterVertically,
                            horizontalArrangement = Arrangement.spacedBy(3.dp)
                        ) {
                            Icon(
                                Icons.Outlined.Timer,
                                contentDescription = null,
                                tint = if (secondsLeft < 60) CineplanetColors.ErrorRed else CineplanetColors.Crimson,
                                modifier = Modifier.size(16.dp)
                            )
                            Text(
                                text = timerText,
                                color = if (secondsLeft < 60) CineplanetColors.ErrorRed else CineplanetColors.Navy,
                                fontSize = 13.sp,
                                fontWeight = FontWeight.ExtraBold,
                                fontFamily = FontFamily.Monospace
                            )
                        }
                        Box(
                            modifier = Modifier
                                .clip(RoundedCornerShape(50))
                                .background(if (vm.bookingGrandTotal > 0) CineplanetColors.Crimson else CineplanetColors.Canvas)
                                .padding(horizontal = 10.dp, vertical = 5.dp)
                        ) {
                            Text(
                                text = formatSoles(vm.bookingGrandTotal),
                                color = if (vm.bookingGrandTotal > 0) Color.White else CineplanetColors.Navy,
                                fontSize = 12.sp,
                                fontWeight = FontWeight.ExtraBold
                            )
                        }
                    }
                }
            }

            // Movie & Showtime context strip
            Column(
                modifier = Modifier
                    .fillMaxWidth()
                    .background(Color(0xFFF8FAFC))
                    .padding(horizontal = 16.dp, vertical = 8.dp)
            ) {
                Text(movie.title, color = CineplanetColors.Navy, fontSize = 13.5.sp, fontWeight = FontWeight.ExtraBold)
                Text(
                    text = "${vm.selectedCinema.name} · ${showtime.room} · ${showtime.format.label} ${showtime.language} · ${showtime.time}",
                    color = CineplanetColors.TextSecondary,
                    fontSize = 11.5.sp
                )
            }

            if (step < 4) {
                Row(
                    modifier = Modifier
                        .fillMaxWidth()
                        .height(44.dp)
                        .background(CineplanetColors.White),
                    verticalAlignment = Alignment.CenterVertically
                ) {
                    StepIconCell(Icons.Outlined.EventSeat, String.format("%02d", vm.selectedSeats.size), step == 0, step > 0, Modifier.weight(1f))
                    StepIconCell(Icons.Outlined.ConfirmationNumber, String.format("%02d", vm.totalTicketsAssigned), step == 1, step > 1, Modifier.weight(1f))
                    StepIconCell(Icons.Outlined.Fastfood, String.format("%02d", vm.totalComboCount), step == 2, step > 2, Modifier.weight(1f))
                    StepIconCell(Icons.Outlined.CreditCard, "S/", step == 3, false, Modifier.weight(1f))
                }
            }
            HorizontalDivider(color = CineplanetColors.Divider)
        }

        // Main Step Body
        Box(modifier = Modifier.weight(1f)) {
            when (step) {
                0 -> {
                    Column(
                        modifier = Modifier
                            .fillMaxSize()
                            .verticalScroll(rememberScrollState())
                            .padding(14.dp),
                        verticalArrangement = Arrangement.spacedBy(12.dp)
                    ) {
                        InteractiveSeatMap(
                            format = showtime.format,
                            selectedSeats = vm.selectedSeats,
                            onToggleSeat = vm::toggleSeat
                        )
                        Surface(shape = RoundedCornerShape(14.dp), color = CineplanetColors.White) {
                            Row(
                                modifier = Modifier
                                    .fillMaxWidth()
                                    .padding(14.dp),
                                horizontalArrangement = Arrangement.SpaceBetween,
                                verticalAlignment = Alignment.CenterVertically
                            ) {
                                Column {
                                    Text("Butacas elegidas (máx. 8)", fontSize = 12.sp, color = CineplanetColors.TextSecondary)
                                    Text(
                                        text = if (vm.selectedSeats.isEmpty()) "Toca el plano para seleccionar" else vm.selectedSeats.joinToString(", "),
                                        color = CineplanetColors.Navy,
                                        fontSize = 15.sp,
                                        fontWeight = FontWeight.ExtraBold
                                    )
                                }
                                Text(
                                    text = formatSoles(vm.ticketsTotal),
                                    color = CineplanetColors.Crimson,
                                    fontSize = 16.sp,
                                    fontWeight = FontWeight.Black
                                )
                            }
                        }
                    }
                }

                1 -> {
                    val base = showtime.basePrice
                    val maxSeats = vm.selectedSeats.size
                    val unusedVouchers = vm.redeemedVouchers.filter { !it.used }
                    Column(
                        modifier = Modifier
                            .fillMaxSize()
                            .verticalScroll(rememberScrollState())
                            .padding(14.dp),
                        verticalArrangement = Arrangement.spacedBy(12.dp)
                    ) {
                        Surface(shape = RoundedCornerShape(16.dp), color = CineplanetColors.White) {
                            Column(
                                modifier = Modifier.padding(14.dp),
                                verticalArrangement = Arrangement.spacedBy(12.dp)
                            ) {
                                Text(
                                    text = "Asigna tus $maxSeats entradas (${vm.totalTicketsAssigned}/$maxSeats)",
                                    color = CineplanetColors.Navy,
                                    fontSize = 15.sp,
                                    fontWeight = FontWeight.ExtraBold
                                )
                                TicketRow(
                                    label = "General ${showtime.format.label}",
                                    price = base,
                                    qty = vm.generalTickets,
                                    onDec = { if (vm.generalTickets > 0) vm.generalTickets -= 1 },
                                    onInc = { if (vm.totalTicketsAssigned < maxSeats) vm.generalTickets += 1 }
                                )
                                HorizontalDivider(color = CineplanetColors.Divider)
                                TicketRow(
                                    label = "Socio Cineplanet (-20%)",
                                    price = base * 0.80,
                                    qty = vm.socioTickets,
                                    onDec = { if (vm.socioTickets > 0) vm.socioTickets -= 1 },
                                    onInc = { if (vm.totalTicketsAssigned < maxSeats) vm.socioTickets += 1 }
                                )
                                HorizontalDivider(color = CineplanetColors.Divider)
                                TicketRow(
                                    label = "Niños / Adulto Mayor (-28%)",
                                    price = base * 0.72,
                                    qty = vm.childTickets,
                                    onDec = { if (vm.childTickets > 0) vm.childTickets -= 1 },
                                    onInc = { if (vm.totalTicketsAssigned < maxSeats) vm.childTickets += 1 }
                                )
                            }
                        }

                        // Promo codes & 2x1 Interbank
                        Surface(shape = RoundedCornerShape(16.dp), color = CineplanetColors.White) {
                            Column(
                                modifier = Modifier.padding(14.dp),
                                verticalArrangement = Arrangement.spacedBy(10.dp)
                            ) {
                                Text("Canjea tus códigos y promociones", color = CineplanetColors.Navy, fontSize = 14.5.sp, fontWeight = FontWeight.ExtraBold)
                                Row(
                                    verticalAlignment = Alignment.CenterVertically,
                                    horizontalArrangement = Arrangement.spacedBy(8.dp)
                                ) {
                                    OutlinedTextField(
                                        value = promoCodeInput,
                                        onValueChange = { promoCodeInput = it.uppercase() },
                                        placeholder = { Text("Ej: YAPE26 o SOCIO20", fontSize = 12.sp) },
                                        singleLine = true,
                                        modifier = Modifier.weight(1f)
                                    )
                                    Button(
                                        onClick = {
                                            val (ok, msg) = vm.applyPromoCode(promoCodeInput)
                                            promoOk = ok
                                            promoMessage = msg
                                        },
                                        colors = ButtonDefaults.buttonColors(
                                            containerColor = if (vm.yapePromoApplied) CineplanetColors.SuccessGreen else CineplanetColors.Crimson
                                        )
                                    ) {
                                        Text(if (vm.yapePromoApplied) "Aplicado ✓" else "Canjear", fontWeight = FontWeight.Bold)
                                    }
                                }

                                // Quick promo chips
                                Row(
                                    horizontalArrangement = Arrangement.spacedBy(8.dp),
                                    verticalAlignment = Alignment.CenterVertically
                                ) {
                                    listOf("YAPE26", "SOCIO20").forEach { code ->
                                        val selected = vm.appliedPromoCode == code
                                        Box(
                                            modifier = Modifier
                                                .clip(RoundedCornerShape(50))
                                                .background(if (selected) CineplanetColors.SuccessGreen else CineplanetColors.Canvas)
                                                .clickable {
                                                    promoCodeInput = code
                                                    val (ok, msg) = vm.applyPromoCode(code)
                                                    promoOk = ok
                                                    promoMessage = msg
                                                }
                                                .padding(horizontal = 11.dp, vertical = 5.dp)
                                        ) {
                                            Text(
                                                text = code,
                                                color = if (selected) Color.White else CineplanetColors.Navy,
                                                fontSize = 11.5.sp,
                                                fontWeight = FontWeight.ExtraBold,
                                                fontFamily = FontFamily.Monospace
                                            )
                                        }
                                    }
                                    Spacer(Modifier.weight(1f))
                                    if (vm.yapePromoApplied) {
                                        Text(
                                            text = "Quitar",
                                            color = CineplanetColors.TextMuted,
                                            fontSize = 11.5.sp,
                                            fontWeight = FontWeight.Bold,
                                            modifier = Modifier.clickable {
                                                vm.clearPromoCode()
                                                promoCodeInput = ""
                                                promoMessage = null
                                            }
                                        )
                                    }
                                }

                                promoMessage?.let {
                                    Text(
                                        text = it,
                                        fontSize = 12.sp,
                                        fontWeight = FontWeight.SemiBold,
                                        color = if (promoOk) CineplanetColors.SuccessGreen else CineplanetColors.ErrorRed
                                    )
                                }

                                HorizontalDivider(color = CineplanetColors.Divider)

                                Row(
                                    modifier = Modifier.fillMaxWidth(),
                                    horizontalArrangement = Arrangement.SpaceBetween,
                                    verticalAlignment = Alignment.CenterVertically
                                ) {
                                    Column(modifier = Modifier.weight(1f)) {
                                        Text("Beneficio 2×1 Interbank", color = CineplanetColors.Navy, fontSize = 13.5.sp, fontWeight = FontWeight.Bold)
                                        Text("Aplica automáticamente con 2 o más butacas", color = CineplanetColors.TextSecondary, fontSize = 11.5.sp)
                                    }
                                    Switch(
                                        checked = vm.interbank2x1Applied,
                                        enabled = maxSeats >= 2,
                                        onCheckedChange = { vm.interbank2x1Applied = it },
                                        colors = SwitchDefaults.colors(checkedTrackColor = CineplanetColors.SuccessGreen)
                                    )
                                }

                                if (unusedVouchers.isNotEmpty()) {
                                    HorizontalDivider(color = CineplanetColors.Divider)
                                    Text("Tus Vouchers Socio Cineplanet:", color = CineplanetColors.Navy, fontSize = 12.5.sp, fontWeight = FontWeight.Bold)
                                    unusedVouchers.forEach { v ->
                                        val selected = vm.appliedSocioVoucher?.id == v.id
                                        Row(
                                            modifier = Modifier
                                                .fillMaxWidth()
                                                .clip(RoundedCornerShape(8.dp))
                                                .background(if (selected) CineplanetColors.SuccessBg else CineplanetColors.Canvas)
                                                .clickable { vm.appliedSocioVoucher = if (selected) null else v }
                                                .padding(horizontal = 10.dp, vertical = 8.dp),
                                            verticalAlignment = Alignment.CenterVertically,
                                            horizontalArrangement = Arrangement.spacedBy(8.dp)
                                        ) {
                                            Icon(
                                                imageVector = Icons.Rounded.CheckCircle,
                                                contentDescription = null,
                                                tint = if (selected) CineplanetColors.SuccessGreen else CineplanetColors.TextMuted,
                                                modifier = Modifier.size(18.dp)
                                            )
                                            Text(
                                                text = "${v.title} (${v.code}) · -${formatSoles(v.discountSoles)}",
                                                fontSize = 12.sp,
                                                fontWeight = FontWeight.Bold,
                                                color = CineplanetColors.TextPrimary
                                            )
                                        }
                                    }
                                }
                            }
                        }
                    }
                }

                2 -> {
                    DulceriaScreen(vm = vm, embeddedInBooking = true)
                }

                3 -> {
                    Column(
                        modifier = Modifier
                            .fillMaxSize()
                            .verticalScroll(rememberScrollState())
                            .padding(14.dp),
                        verticalArrangement = Arrangement.spacedBy(12.dp)
                    ) {
                        // SSL Security Banner
                        Surface(
                            shape = RoundedCornerShape(14.dp),
                            color = Color(0xFFE8F1FC)
                        ) {
                            Row(
                                modifier = Modifier
                                    .fillMaxWidth()
                                    .padding(12.dp),
                                horizontalArrangement = Arrangement.spacedBy(10.dp),
                                verticalAlignment = Alignment.Top
                            ) {
                                Icon(Icons.Outlined.Lock, null, tint = CineplanetColors.Navy, modifier = Modifier.size(22.dp))
                                Column(verticalArrangement = Arrangement.spacedBy(2.dp)) {
                                    Text("Pago Seguro · Pasarela Cineplanet", color = CineplanetColors.Navy, fontSize = 13.5.sp, fontWeight = FontWeight.ExtraBold)
                                    Text(
                                        text = "Conexión cifrada SSL. Emisión inmediata de tus códigos QR para ingreso directo a sala.",
                                        color = CineplanetColors.TextSecondary,
                                        fontSize = 11.5.sp
                                    )
                                }
                            }
                        }

                        // Payment Methods
                        Surface(shape = RoundedCornerShape(16.dp), color = CineplanetColors.White) {
                            Column(
                                modifier = Modifier.padding(14.dp),
                                verticalArrangement = Arrangement.spacedBy(8.dp)
                            ) {
                                Text("Elige tu medio de pago", color = CineplanetColors.Navy, fontSize = 15.sp, fontWeight = FontWeight.ExtraBold)
                                PaymentMethod.entries.forEach { method ->
                                    val selected = vm.selectedPaymentMethod == method
                                    val (icon, tint) = when (method) {
                                        PaymentMethod.GOOGLE_PAY -> Icons.Outlined.AccountBalanceWallet to CineplanetColors.Navy
                                        PaymentMethod.YAPE -> Icons.Outlined.PhoneAndroid to CineplanetColors.YapePurple
                                        PaymentMethod.PLIN -> Icons.Outlined.QrCode2 to CineplanetColors.YapeTeal
                                        PaymentMethod.CARD -> Icons.Outlined.CreditCard to CineplanetColors.NavyRoyal
                                    }
                                    Row(
                                        modifier = Modifier
                                            .fillMaxWidth()
                                            .clip(RoundedCornerShape(12.dp))
                                            .background(if (selected) Color(0xFFFDF2F6) else Color.White)
                                            .border(
                                                if (selected) 1.5.dp else 1.dp,
                                                if (selected) CineplanetColors.Crimson else CineplanetColors.Divider,
                                                RoundedCornerShape(12.dp)
                                            )
                                            .clickable { vm.selectedPaymentMethod = method }
                                            .padding(10.dp),
                                        verticalAlignment = Alignment.CenterVertically
                                    ) {
                                        Box(
                                            modifier = Modifier
                                                .size(36.dp)
                                                .clip(RoundedCornerShape(9.dp))
                                                .background(tint.copy(alpha = 0.13f)),
                                            contentAlignment = Alignment.Center
                                        ) {
                                            Icon(icon, null, tint = tint, modifier = Modifier.size(19.dp))
                                        }
                                        Spacer(Modifier.width(10.dp))
                                        Column(modifier = Modifier.weight(1f)) {
                                            Text(method.label, color = CineplanetColors.Navy, fontSize = 13.5.sp, fontWeight = FontWeight.Bold)
                                            Text(method.subtitle, color = CineplanetColors.TextSecondary, fontSize = 11.5.sp)
                                        }
                                        RadioButton(
                                            selected = selected,
                                            onClick = { vm.selectedPaymentMethod = method },
                                            colors = RadioButtonDefaults.colors(selectedColor = CineplanetColors.Crimson)
                                        )
                                    }
                                }

                                HorizontalDivider(color = CineplanetColors.Divider)
                                Row(horizontalArrangement = Arrangement.spacedBy(8.dp)) {
                                    listOf("Boleta Electrónica", "Factura Electrónica").forEach { receipt ->
                                        val active = vm.selectedReceiptType == receipt
                                        Box(
                                            modifier = Modifier
                                                .weight(1f)
                                                .clip(RoundedCornerShape(10.dp))
                                                .background(if (active) CineplanetColors.Navy else CineplanetColors.Canvas)
                                                .clickable { vm.selectedReceiptType = receipt }
                                                .padding(vertical = 9.dp),
                                            contentAlignment = Alignment.Center
                                        ) {
                                            Text(
                                                text = receipt,
                                                color = if (active) Color.White else CineplanetColors.Navy,
                                                fontSize = 12.sp,
                                                fontWeight = FontWeight.Bold
                                            )
                                        }
                                    }
                                }
                            }
                        }

                        // Error feedback if /error or /fallo-funcional triggered
                        vm.lastErrorRecord?.let { err ->
                            Surface(
                                shape = RoundedCornerShape(14.dp),
                                color = CineplanetColors.ErrorBg,
                                border = BorderStroke(1.dp, CineplanetColors.ErrorRed)
                            ) {
                                Column(
                                    modifier = Modifier.padding(12.dp),
                                    verticalArrangement = Arrangement.spacedBy(4.dp)
                                ) {
                                    Row(verticalAlignment = Alignment.CenterVertically) {
                                        Icon(Icons.Outlined.WarningAmber, null, tint = CineplanetColors.ErrorRed, modifier = Modifier.size(18.dp))
                                        Spacer(Modifier.width(6.dp))
                                        Text(
                                            text = if (err.httpStatus >= 500)
                                                "No pudimos completar tu pago (HTTP ${err.httpStatus})"
                                            else "No se pudo confirmar tu compra",
                                            color = CineplanetColors.ErrorRed,
                                            fontSize = 13.sp,
                                            fontWeight = FontWeight.ExtraBold
                                        )
                                    }
                                    Text(err.detail, color = Color(0xFF7F1D1D), fontSize = 12.sp)
                                    Text(
                                        text = "Ref: ${err.complexCode} · ${err.latencyMs} ms · Trace: ${err.traceId.take(14)}…",
                                        color = Color(0xFF991B1B),
                                        fontSize = 10.5.sp,
                                        fontFamily = FontFamily.Monospace
                                    )
                                }
                            }
                        }

                        // Summary breakdown
                        Surface(shape = RoundedCornerShape(16.dp), color = CineplanetColors.White) {
                            Column(
                                modifier = Modifier.padding(14.dp),
                                verticalArrangement = Arrangement.spacedBy(6.dp)
                            ) {
                                Text("Resumen de compra", color = CineplanetColors.Navy, fontSize = 14.5.sp, fontWeight = FontWeight.ExtraBold)
                                SummaryRow("Entradas (${vm.selectedSeats.joinToString(", ")})", formatSoles(vm.ticketsTotal))
                                if (vm.combosTotal > 0) SummaryRow("Dulcería (${vm.totalComboCount} ítems)", formatSoles(vm.combosTotal))
                                SummaryRow("Cargo por servicio", formatSoles(vm.serviceFee))
                                HorizontalDivider(color = CineplanetColors.Divider)
                                SummaryRow("TOTAL A PAGAR", formatSoles(vm.bookingGrandTotal), bold = true)
                            }
                        }

                        // Discreet Collapsible Cloud Network Options (collapsed by default for live SRE demos)
                        Surface(shape = RoundedCornerShape(14.dp), color = CineplanetColors.White) {
                            Column(modifier = Modifier.padding(12.dp)) {
                                Row(
                                    modifier = Modifier
                                        .fillMaxWidth()
                                        .clickable { showNetworkOptions = !showNetworkOptions },
                                    verticalAlignment = Alignment.CenterVertically,
                                    horizontalArrangement = Arrangement.SpaceBetween
                                ) {
                                    Row(
                                        verticalAlignment = Alignment.CenterVertically,
                                        horizontalArrangement = Arrangement.spacedBy(8.dp)
                                    ) {
                                        Icon(Icons.Outlined.Tune, null, tint = CineplanetColors.TextMuted, modifier = Modifier.size(16.dp))
                                        Text(
                                            text = "Opciones técnicas de red",
                                            color = CineplanetColors.TextSecondary,
                                            fontSize = 12.5.sp,
                                            fontWeight = FontWeight.SemiBold
                                        )
                                    }
                                    Row(
                                        verticalAlignment = Alignment.CenterVertically,
                                        horizontalArrangement = Arrangement.spacedBy(6.dp)
                                    ) {
                                        Box(
                                            modifier = Modifier
                                                .size(7.dp)
                                                .clip(CircleShape)
                                                .background(if (vm.apiOnline) CineplanetColors.SuccessGreen else CineplanetColors.WarningAmber)
                                        )
                                        Icon(
                                            imageVector = if (showNetworkOptions) Icons.Rounded.KeyboardArrowUp else Icons.Rounded.KeyboardArrowDown,
                                            contentDescription = null,
                                            tint = CineplanetColors.Navy,
                                            modifier = Modifier.size(18.dp)
                                        )
                                    }
                                }

                                AnimatedVisibility(visible = showNetworkOptions) {
                                    Column(
                                        modifier = Modifier.padding(top = 10.dp),
                                        verticalArrangement = Arrangement.spacedBy(7.dp)
                                    ) {
                                        Row(
                                            modifier = Modifier.fillMaxWidth(),
                                            horizontalArrangement = Arrangement.SpaceBetween
                                        ) {
                                            Text(
                                                text = if (vm.apiOnline) "Conectado en vivo · Azure Cloud" else "Respaldo local activo",
                                                color = CineplanetColors.TextMuted,
                                                fontSize = 11.sp,
                                                fontWeight = FontWeight.SemiBold
                                            )
                                            Text(
                                                text = vm.selectedCinema.telemetryCode,
                                                color = CineplanetColors.Navy,
                                                fontSize = 10.5.sp,
                                                fontWeight = FontWeight.Bold,
                                                fontFamily = FontFamily.Monospace
                                            )
                                        }
                                        LabScenario.entries.forEach { sc ->
                                            val selected = vm.labScenario == sc
                                            Row(
                                                modifier = Modifier
                                                    .fillMaxWidth()
                                                    .clip(RoundedCornerShape(10.dp))
                                                    .background(if (selected) Color(0xFFEEF5FC) else CineplanetColors.Canvas)
                                                    .border(
                                                        1.dp,
                                                        if (selected) CineplanetColors.Navy else Color.Transparent,
                                                        RoundedCornerShape(10.dp)
                                                    )
                                                    .clickable { vm.labScenario = sc }
                                                    .padding(horizontal = 10.dp, vertical = 8.dp),
                                                horizontalArrangement = Arrangement.SpaceBetween,
                                                verticalAlignment = Alignment.CenterVertically
                                            ) {
                                                Column(modifier = Modifier.weight(1f)) {
                                                    Text(sc.title, color = CineplanetColors.TextPrimary, fontSize = 12.sp, fontWeight = FontWeight.Bold)
                                                    Text(sc.subtitle, color = CineplanetColors.TextMuted, fontSize = 10.5.sp)
                                                }
                                                Text(
                                                    text = sc.endpoint,
                                                    color = CineplanetColors.Navy,
                                                    fontSize = 10.5.sp,
                                                    fontWeight = FontWeight.Bold,
                                                    fontFamily = FontFamily.Monospace
                                                )
                                            }
                                        }
                                    }
                                }
                            }
                        }
                    }
                }

                4 -> {
                    Column(
                        modifier = Modifier
                            .fillMaxSize()
                            .verticalScroll(rememberScrollState())
                            .padding(16.dp),
                        verticalArrangement = Arrangement.spacedBy(14.dp),
                        horizontalAlignment = Alignment.CenterHorizontally
                    ) {
                        Row(
                            verticalAlignment = Alignment.CenterVertically,
                            horizontalArrangement = Arrangement.spacedBy(8.dp)
                        ) {
                            Icon(Icons.Rounded.CheckCircle, null, tint = CineplanetColors.SuccessGreen, modifier = Modifier.size(28.dp))
                            Text(
                                text = "¡Compra confirmada!",
                                color = CineplanetColors.Navy,
                                fontSize = 18.sp,
                                fontWeight = FontWeight.ExtraBold
                            )
                        }
                        vm.latestIssuedPass?.let { pass ->
                            GoogleWalletPassCard(pass = pass)
                        }
                        Button(
                            onClick = onClose,
                            modifier = Modifier
                                .fillMaxWidth()
                                .height(48.dp),
                            shape = RoundedCornerShape(12.dp),
                            colors = ButtonDefaults.buttonColors(containerColor = CineplanetColors.Navy)
                        ) {
                            Text("Listo · Volver a Cineplanet", fontWeight = FontWeight.ExtraBold)
                        }
                    }
                }
            }
        }

        // Bottom Navigation Action Bar
        if (step < 4) {
            Surface(color = CineplanetColors.White, shadowElevation = 8.dp) {
                Row(
                    modifier = Modifier
                        .fillMaxWidth()
                        .padding(horizontal = 16.dp, vertical = 10.dp),
                    horizontalArrangement = Arrangement.spacedBy(10.dp)
                ) {
                    if (step > 0) {
                        OutlinedButton(
                            onClick = { step -= 1 },
                            modifier = Modifier.height(48.dp),
                            shape = RoundedCornerShape(12.dp)
                        ) {
                            Text("Atrás", color = CineplanetColors.Navy, fontWeight = FontWeight.Bold)
                        }
                    }

                    val canContinue = when (step) {
                        0 -> vm.selectedSeats.isNotEmpty()
                        1 -> vm.totalTicketsAssigned == vm.selectedSeats.size && vm.selectedSeats.isNotEmpty()
                        2 -> true
                        3 -> !vm.isProcessingPayment
                        else -> true
                    }

                    Button(
                        onClick = {
                            if (step < 3) {
                                step += 1
                            } else {
                                vm.confirmPurchase { ok ->
                                    if (ok) step = 4
                                }
                            }
                        },
                        enabled = canContinue,
                        modifier = Modifier
                            .weight(1f)
                            .height(48.dp),
                        shape = RoundedCornerShape(12.dp),
                        colors = ButtonDefaults.buttonColors(
                            containerColor = if (step == 3) CineplanetColors.Crimson else CineplanetColors.Navy
                        )
                    ) {
                        if (vm.isProcessingPayment) {
                            CircularProgressIndicator(modifier = Modifier.size(19.dp), color = Color.White, strokeWidth = 2.dp)
                            Spacer(Modifier.width(8.dp))
                            Text("Procesando pago...", fontWeight = FontWeight.Bold)
                        } else {
                            Text(
                                text = when (step) {
                                    0 -> "Continuar (${vm.selectedSeats.size} butacas)"
                                    1 -> "Continuar a Dulcería"
                                    2 -> if (vm.totalComboCount > 0) "Ir al Pago (${vm.totalComboCount} combos)" else "Omitir e ir al Pago"
                                    else -> "Pagar · ${formatSoles(vm.bookingGrandTotal)}"
                                },
                                fontSize = 14.5.sp,
                                fontWeight = FontWeight.ExtraBold
                            )
                        }
                    }
                }
            }
        }
    }
}

@Composable
private fun StepIconCell(icon: ImageVector, badge: String, active: Boolean, done: Boolean, modifier: Modifier) {
    val tint = when {
        active -> CineplanetColors.Crimson
        done -> CineplanetColors.Navy
        else -> CineplanetColors.TextMuted
    }
    Column(
        modifier = modifier,
        horizontalAlignment = Alignment.CenterHorizontally
    ) {
        Row(
            verticalAlignment = Alignment.CenterVertically,
            horizontalArrangement = Arrangement.spacedBy(4.dp)
        ) {
            Icon(icon, contentDescription = null, tint = tint, modifier = Modifier.size(18.dp))
            Text(badge, color = tint, fontSize = 11.5.sp, fontWeight = FontWeight.ExtraBold)
        }
        Spacer(Modifier.height(4.dp))
        Box(
            modifier = Modifier
                .fillMaxWidth()
                .height(3.dp)
                .background(if (active) CineplanetColors.Crimson else if (done) CineplanetColors.Navy else Color.Transparent)
        )
    }
}

@Composable
private fun TicketRow(label: String, price: Double, qty: Int, onDec: () -> Unit, onInc: () -> Unit) {
    Row(
        modifier = Modifier.fillMaxWidth(),
        horizontalArrangement = Arrangement.SpaceBetween,
        verticalAlignment = Alignment.CenterVertically
    ) {
        Column {
            Text(label, color = CineplanetColors.Navy, fontSize = 13.5.sp, fontWeight = FontWeight.Bold)
            Text(formatSoles(price), color = CineplanetColors.Crimson, fontSize = 13.sp, fontWeight = FontWeight.ExtraBold)
        }
        CircularQuantityStepper(quantity = qty, onDecrement = onDec, onIncrement = onInc)
    }
}

@Composable
private fun SummaryRow(label: String, value: String, bold: Boolean = false) {
    Row(
        modifier = Modifier.fillMaxWidth(),
        horizontalArrangement = Arrangement.SpaceBetween
    ) {
        Text(
            text = label,
            color = if (bold) CineplanetColors.Navy else CineplanetColors.TextSecondary,
            fontSize = if (bold) 14.5.sp else 12.5.sp,
            fontWeight = if (bold) FontWeight.ExtraBold else FontWeight.Medium
        )
        Text(
            text = value,
            color = if (bold) CineplanetColors.Crimson else CineplanetColors.TextPrimary,
            fontSize = if (bold) 15.5.sp else 12.5.sp,
            fontWeight = if (bold) FontWeight.Black else FontWeight.Bold
        )
    }
}
