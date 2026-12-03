package edu.utp.g1.cineplanetlima.ui.screens

import androidx.compose.foundation.background
import androidx.compose.foundation.border
import androidx.compose.foundation.clickable
import androidx.compose.foundation.layout.Arrangement
import androidx.compose.foundation.layout.Box
import androidx.compose.foundation.layout.Column
import androidx.compose.foundation.layout.ExperimentalLayoutApi
import androidx.compose.foundation.layout.FlowRow
import androidx.compose.foundation.layout.PaddingValues
import androidx.compose.foundation.layout.Row
import androidx.compose.foundation.layout.Spacer
import androidx.compose.foundation.layout.fillMaxSize
import androidx.compose.foundation.layout.fillMaxWidth
import androidx.compose.foundation.layout.height
import androidx.compose.foundation.layout.imePadding
import androidx.compose.foundation.layout.navigationBarsPadding
import androidx.compose.foundation.layout.padding
import androidx.compose.foundation.layout.size
import androidx.compose.foundation.layout.statusBarsPadding
import androidx.compose.foundation.layout.width
import androidx.compose.foundation.lazy.LazyColumn
import androidx.compose.foundation.lazy.LazyRow
import androidx.compose.foundation.lazy.items
import androidx.compose.foundation.shape.CircleShape
import androidx.compose.foundation.shape.RoundedCornerShape
import androidx.compose.material.icons.Icons
import androidx.compose.material.icons.automirrored.rounded.ArrowBack
import androidx.compose.material.icons.automirrored.rounded.Send
import androidx.compose.material.icons.outlined.ConfirmationNumber
import androidx.compose.material.icons.outlined.DeleteSweep
import androidx.compose.material.icons.outlined.Refresh
import androidx.compose.material.icons.outlined.SmartToy
import androidx.compose.material3.Button
import androidx.compose.material3.ButtonDefaults
import androidx.compose.material3.HorizontalDivider
import androidx.compose.material3.Icon
import androidx.compose.material3.IconButton
import androidx.compose.material3.OutlinedTextField
import androidx.compose.material3.Surface
import androidx.compose.material3.Text
import androidx.compose.runtime.Composable
import androidx.compose.runtime.getValue
import androidx.compose.runtime.mutableStateOf
import androidx.compose.runtime.remember
import androidx.compose.runtime.setValue
import androidx.compose.ui.Alignment
import androidx.compose.ui.Modifier
import androidx.compose.ui.draw.clip
import androidx.compose.ui.graphics.Color
import androidx.compose.ui.text.font.FontFamily
import androidx.compose.ui.text.font.FontWeight
import androidx.compose.ui.unit.dp
import androidx.compose.ui.unit.sp
import edu.utp.g1.cineplanetlima.data.MockCatalog
import edu.utp.g1.cineplanetlima.model.LabScenario
import edu.utp.g1.cineplanetlima.model.MainTab
import edu.utp.g1.cineplanetlima.model.TelemetryMode
import edu.utp.g1.cineplanetlima.model.TelemetryRecord
import edu.utp.g1.cineplanetlima.model.TelemetryStatus
import edu.utp.g1.cineplanetlima.state.CineplanetViewModel
import edu.utp.g1.cineplanetlima.theme.CineplanetColors
import edu.utp.g1.cineplanetlima.ui.components.GoogleWalletPassCard
import java.text.SimpleDateFormat
import java.util.Date
import java.util.Locale

@Composable
fun ObservabilityCloudScreen(
    vm: CineplanetViewModel,
    onBack: () -> Unit
) {
    Column(
        modifier = Modifier
            .fillMaxSize()
            .background(CineplanetColors.SreSurface)
            .navigationBarsPadding()
    ) {
        // Dark SRE Top Bar
        Row(
            modifier = Modifier
                .fillMaxWidth()
                .background(Color(0xFF070D18))
                .statusBarsPadding()
                .height(56.dp)
                .padding(horizontal = 6.dp),
            verticalAlignment = Alignment.CenterVertically,
            horizontalArrangement = Arrangement.SpaceBetween
        ) {
            Row(verticalAlignment = Alignment.CenterVertically) {
                IconButton(onClick = onBack) {
                    Icon(Icons.AutoMirrored.Rounded.ArrowBack, contentDescription = "Volver", tint = Color.White)
                }
                Column {
                    Text("Observabilidad Cloud", color = Color.White, fontSize = 16.sp, fontWeight = FontWeight.ExtraBold)
                    Text("UTP Grupo 1 · canal=android-app", color = CineplanetColors.YapeTeal, fontSize = 11.sp, fontWeight = FontWeight.Bold)
                }
            }
            Row {
                IconButton(onClick = { vm.refreshHealth() }) {
                    Icon(Icons.Outlined.Refresh, contentDescription = "Verificar API", tint = Color.White)
                }
                if (vm.telemetryHistory.isNotEmpty()) {
                    IconButton(onClick = { vm.clearTelemetry() }) {
                        Icon(Icons.Outlined.DeleteSweep, contentDescription = "Limpiar trazas", tint = Color(0xFF94A3B8))
                    }
                }
            }
        }

        LazyColumn(
            modifier = Modifier.fillMaxSize(),
            contentPadding = PaddingValues(16.dp),
            verticalArrangement = Arrangement.spacedBy(12.dp)
        ) {
            // Connection status card
            item {
                Surface(
                    shape = RoundedCornerShape(16.dp),
                    color = CineplanetColors.SreCard,
                    border = androidx.compose.foundation.BorderStroke(
                        1.dp,
                        if (vm.apiOnline) CineplanetColors.YapeTeal else CineplanetColors.SreBorder
                    )
                ) {
                    Column(
                        modifier = Modifier
                            .fillMaxWidth()
                            .padding(14.dp),
                        verticalArrangement = Arrangement.spacedBy(6.dp)
                    ) {
                        Row(
                            verticalAlignment = Alignment.CenterVertically,
                            horizontalArrangement = Arrangement.spacedBy(8.dp)
                        ) {
                            Box(
                                modifier = Modifier
                                    .size(10.dp)
                                    .clip(CircleShape)
                                    .background(if (vm.apiOnline) Color(0xFF22C55E) else Color(0xFFF59E0B))
                            )
                            Text(
                                text = if (vm.apiOnline) "CONECTADO A CINEPLANET-API" else "RESPALDO LOCAL ACTIVO",
                                color = Color.White,
                                fontSize = 12.5.sp,
                                fontWeight = FontWeight.ExtraBold
                            )
                        }
                        Text(
                            text = "Endpoint destino: ${vm.client.baseUrl} (Azure Cloud VM)",
                            color = Color(0xFF93C5FD),
                            fontSize = 11.5.sp,
                            fontFamily = FontFamily.Monospace
                        )
                        Text(
                            text = "Pipeline: Android → cineplanet-api → cineplanet-pagos → Prometheus / Grafana Panel 7 / Alertmanager / Azure Application Insights.",
                            color = Color(0xFFCBD5E1),
                            fontSize = 11.5.sp
                        )
                    }
                }
            }

            // Target Lima cinema picker
            item {
                Column(verticalArrangement = Arrangement.spacedBy(8.dp)) {
                    Text("SEDE DE DESTINO (ETIQUETA PROMETHEUS / AZURE)", color = Color(0xFF94A3B8), fontSize = 10.5.sp, fontWeight = FontWeight.Bold)
                    LazyRow(horizontalArrangement = Arrangement.spacedBy(8.dp)) {
                        items(MockCatalog.cinemas.take(6)) { cinema ->
                            val selected = cinema.id == vm.selectedCinema.id
                            Box(
                                modifier = Modifier
                                    .clip(RoundedCornerShape(10.dp))
                                    .background(if (selected) CineplanetColors.Crimson else CineplanetColors.SreCard)
                                    .border(1.dp, if (selected) CineplanetColors.Crimson else CineplanetColors.SreBorder, RoundedCornerShape(10.dp))
                                    .clickable { vm.selectedCinema = cinema }
                                    .padding(horizontal = 12.dp, vertical = 7.dp)
                            ) {
                                Text(cinema.telemetryCode, color = Color.White, fontSize = 11.5.sp, fontWeight = FontWeight.Bold)
                            }
                        }
                    }
                }
            }

            // 4 One-Tap SRE Probes
            item {
                Column(verticalArrangement = Arrangement.spacedBy(8.dp)) {
                    Text("DISPARAR ESCENARIOS SRE EN VIVO", color = Color(0xFF94A3B8), fontSize = 10.5.sp, fontWeight = FontWeight.Bold)
                    Row(horizontalArrangement = Arrangement.spacedBy(8.dp)) {
                        ProbeButton(LabScenario.NORMAL, Color(0xFF15803D), Modifier.weight(1f)) { vm.runQuickProbe(LabScenario.NORMAL) }
                        ProbeButton(LabScenario.LENTO, Color(0xFFB45309), Modifier.weight(1f)) { vm.runQuickProbe(LabScenario.LENTO) }
                    }
                    Row(horizontalArrangement = Arrangement.spacedBy(8.dp)) {
                        ProbeButton(LabScenario.FALLO_FUNCIONAL, Color(0xFF6D28D9), Modifier.weight(1f)) { vm.runQuickProbe(LabScenario.FALLO_FUNCIONAL) }
                        ProbeButton(LabScenario.ERROR, Color(0xFFB91C1C), Modifier.weight(1f)) { vm.runQuickProbe(LabScenario.ERROR) }
                    }
                }
            }

            // Trace History
            item {
                Text(
                    text = "HISTORIAL DE TRAZAS W3C (${vm.telemetryHistory.size})",
                    color = Color(0xFF94A3B8),
                    fontSize = 10.5.sp,
                    fontWeight = FontWeight.Bold
                )
            }

            if (vm.telemetryHistory.isEmpty()) {
                item {
                    Surface(shape = RoundedCornerShape(14.dp), color = CineplanetColors.SreCard) {
                        Text(
                            text = "Aún no hay trazas en esta sesión. Presiona cualquiera de los 4 escenarios arriba o completa una compra desde Películas.",
                            color = Color(0xFF94A3B8),
                            fontSize = 12.5.sp,
                            modifier = Modifier.padding(16.dp)
                        )
                    }
                }
            } else {
                items(vm.telemetryHistory, key = { it.id }) { rec ->
                    TraceLogCard(rec)
                }
            }
        }
    }
}

@Composable
private fun ProbeButton(scenario: LabScenario, accent: Color, modifier: Modifier, onClick: () -> Unit) {
    Surface(
        modifier = modifier.clickable(onClick = onClick),
        shape = RoundedCornerShape(12.dp),
        color = accent.copy(alpha = 0.22f),
        border = androidx.compose.foundation.BorderStroke(1.dp, accent)
    ) {
        Column(modifier = Modifier.padding(12.dp), verticalArrangement = Arrangement.spacedBy(2.dp)) {
            Text(scenario.endpoint, color = Color.White, fontSize = 13.5.sp, fontWeight = FontWeight.Black, fontFamily = FontFamily.Monospace)
            Text(scenario.subtitle, color = Color(0xFFE2E8F0), fontSize = 10.5.sp)
        }
    }
}

@Composable
private fun TraceLogCard(rec: TelemetryRecord) {
    val timeStr = remember(rec.timestampMillis) {
        SimpleDateFormat("HH:mm:ss", Locale.getDefault()).format(Date(rec.timestampMillis))
    }
    val statusColor = when (rec.functionalStatus) {
        TelemetryStatus.OK -> Color(0xFF22C55E)
        TelemetryStatus.LENTO -> Color(0xFFF59E0B)
        TelemetryStatus.ERROR_500 -> Color(0xFFEF4444)
        TelemetryStatus.FALLO_FUNCIONAL -> Color(0xFFA78BFA)
    }

    Surface(
        shape = RoundedCornerShape(14.dp),
        color = CineplanetColors.SreCard,
        border = androidx.compose.foundation.BorderStroke(1.dp, CineplanetColors.SreBorder)
    ) {
        Column(
            modifier = Modifier
                .fillMaxWidth()
                .padding(12.dp),
            verticalArrangement = Arrangement.spacedBy(5.dp)
        ) {
            Row(
                modifier = Modifier.fillMaxWidth(),
                horizontalArrangement = Arrangement.SpaceBetween,
                verticalAlignment = Alignment.CenterVertically
            ) {
                Text(
                    text = "${rec.endpoint} · ${rec.complexCode}",
                    color = Color.White,
                    fontSize = 13.sp,
                    fontWeight = FontWeight.ExtraBold
                )
                Box(
                    modifier = Modifier
                        .clip(RoundedCornerShape(50))
                        .background(statusColor.copy(alpha = 0.2f))
                        .padding(horizontal = 8.dp, vertical = 3.dp)
                ) {
                    Text(
                        text = "HTTP ${rec.httpStatus} · ${rec.functionalStatus.label}",
                        color = statusColor,
                        fontSize = 10.sp,
                        fontWeight = FontWeight.ExtraBold
                    )
                }
            }
            Text(
                text = "Trace ID: ${rec.traceId}",
                color = Color(0xFF93C5FD),
                fontSize = 10.5.sp,
                fontFamily = FontFamily.Monospace
            )
            Row(
                modifier = Modifier.fillMaxWidth(),
                horizontalArrangement = Arrangement.SpaceBetween
            ) {
                Text(
                    text = "$timeStr · ${rec.latencyMs} ms · ${rec.idempotencyKey}",
                    color = Color(0xFF94A3B8),
                    fontSize = 10.5.sp,
                    fontFamily = FontFamily.Monospace
                )
                Text(
                    text = if (rec.mode == TelemetryMode.LIVE_API) "LIVE API" else "SIMULADO",
                    color = if (rec.mode == TelemetryMode.LIVE_API) CineplanetColors.YapeTeal else Color(0xFFFBBF24),
                    fontSize = 10.sp,
                    fontWeight = FontWeight.Black
                )
            }
        }
    }
}

@OptIn(ExperimentalLayoutApi::class)
@Composable
fun MayiChatScreen(
    vm: CineplanetViewModel,
    onBack: () -> Unit
) {
    var input by remember { mutableStateOf("") }
    val quickPrompts = listOf("¿Cómo canjeo Yape Promo?", "Sabores de cancha", "Mis puntos Socio", "Estrenos en Lima")

    Column(
        modifier = Modifier
            .fillMaxSize()
            .background(CineplanetColors.Canvas)
            .navigationBarsPadding()
            .imePadding()
    ) {
        Row(
            modifier = Modifier
                .fillMaxWidth()
                .background(CineplanetColors.Navy)
                .statusBarsPadding()
                .height(58.dp)
                .padding(horizontal = 6.dp),
            verticalAlignment = Alignment.CenterVertically
        ) {
            IconButton(onClick = onBack) {
                Icon(Icons.AutoMirrored.Rounded.ArrowBack, contentDescription = "Volver", tint = Color.White)
            }
            Box(
                modifier = Modifier
                    .size(34.dp)
                    .clip(CircleShape)
                    .background(CineplanetColors.Crimson),
                contentAlignment = Alignment.Center
            ) {
                Icon(Icons.Outlined.SmartToy, null, tint = Color.White, modifier = Modifier.size(20.dp))
            }
            Spacer(Modifier.width(10.dp))
            Column {
                Text("Mayi · Asesora Virtual", color = Color.White, fontSize = 15.5.sp, fontWeight = FontWeight.ExtraBold)
                Text("Cineplanet Perú · Atención en línea", color = Color(0xFF93C5FD), fontSize = 11.sp)
            }
        }

        LazyColumn(
            modifier = Modifier.weight(1f),
            contentPadding = PaddingValues(14.dp),
            verticalArrangement = Arrangement.spacedBy(10.dp)
        ) {
            items(vm.mayiMessages, key = { it.id }) { msg ->
                Row(
                    modifier = Modifier.fillMaxWidth(),
                    horizontalArrangement = if (msg.isUser) Arrangement.End else Arrangement.Start
                ) {
                    Surface(
                        shape = RoundedCornerShape(
                            topStart = 16.dp,
                            topEnd = 16.dp,
                            bottomStart = if (msg.isUser) 16.dp else 4.dp,
                            bottomEnd = if (msg.isUser) 4.dp else 16.dp
                        ),
                        color = if (msg.isUser) CineplanetColors.Navy else CineplanetColors.White,
                        shadowElevation = 1.dp,
                        modifier = Modifier.fillMaxWidth(0.84f)
                    ) {
                        Text(
                            text = msg.text,
                            color = if (msg.isUser) Color.White else CineplanetColors.TextPrimary,
                            fontSize = 13.5.sp,
                            lineHeight = 19.sp,
                            modifier = Modifier.padding(12.dp)
                        )
                    }
                }
            }
        }

        // Quick chips
        FlowRow(
            modifier = Modifier
                .fillMaxWidth()
                .background(CineplanetColors.White)
                .padding(horizontal = 12.dp, vertical = 8.dp),
            horizontalArrangement = Arrangement.spacedBy(6.dp),
            verticalArrangement = Arrangement.spacedBy(6.dp)
        ) {
            quickPrompts.forEach { q ->
                Box(
                    modifier = Modifier
                        .clip(RoundedCornerShape(50))
                        .background(Color(0xFFEEF4FB))
                        .clickable { vm.sendMayiMessage(q) }
                        .padding(horizontal = 10.dp, vertical = 6.dp)
                ) {
                    Text(q, color = CineplanetColors.Navy, fontSize = 11.5.sp, fontWeight = FontWeight.Bold)
                }
            }
        }
        HorizontalDivider(color = CineplanetColors.Divider)

        Row(
            modifier = Modifier
                .fillMaxWidth()
                .background(CineplanetColors.White)
                .padding(10.dp),
            verticalAlignment = Alignment.CenterVertically,
            horizontalArrangement = Arrangement.spacedBy(8.dp)
        ) {
            OutlinedTextField(
                value = input,
                onValueChange = { input = it },
                placeholder = { Text("Escribe tu consulta a Mayi...", fontSize = 13.sp) },
                singleLine = true,
                modifier = Modifier.weight(1f)
            )
            IconButton(
                onClick = {
                    if (input.isNotBlank()) {
                        vm.sendMayiMessage(input)
                        input = ""
                    }
                },
                modifier = Modifier
                    .size(46.dp)
                    .clip(CircleShape)
                    .background(CineplanetColors.Crimson)
            ) {
                Icon(Icons.AutoMirrored.Rounded.Send, contentDescription = "Enviar", tint = Color.White)
            }
        }
    }
}

@Composable
fun PassesScreen(
    vm: CineplanetViewModel,
    onBack: () -> Unit
) {
    Column(
        modifier = Modifier
            .fillMaxSize()
            .background(CineplanetColors.Canvas)
            .navigationBarsPadding()
    ) {
        Row(
            modifier = Modifier
                .fillMaxWidth()
                .background(CineplanetColors.White)
                .statusBarsPadding()
                .height(54.dp)
                .padding(horizontal = 6.dp),
            verticalAlignment = Alignment.CenterVertically
        ) {
            IconButton(onClick = onBack) {
                Icon(Icons.AutoMirrored.Rounded.ArrowBack, contentDescription = "Volver", tint = CineplanetColors.Navy)
            }
            Text("Mis Compras (Pases QR)", color = CineplanetColors.Navy, fontSize = 18.sp, fontWeight = FontWeight.ExtraBold)
        }
        HorizontalDivider(color = CineplanetColors.Divider)

        if (vm.purchasedPasses.isEmpty()) {
            Column(
                modifier = Modifier
                    .fillMaxSize()
                    .padding(32.dp),
                verticalArrangement = Arrangement.Center,
                horizontalAlignment = Alignment.CenterHorizontally
            ) {
                Icon(Icons.Outlined.ConfirmationNumber, null, tint = CineplanetColors.TextMuted, modifier = Modifier.size(56.dp))
                Spacer(Modifier.height(12.dp))
                Text("Aún no tienes entradas emitidas", color = CineplanetColors.Navy, fontSize = 16.sp, fontWeight = FontWeight.ExtraBold)
                Spacer(Modifier.height(6.dp))
                Text(
                    text = "Compra entradas desde Películas o combos desde Dulcería y tus códigos QR estilo Google Wallet aparecerán aquí.",
                    color = CineplanetColors.TextSecondary,
                    fontSize = 13.sp
                )
                Spacer(Modifier.height(16.dp))
                Button(
                    onClick = {
                        onBack()
                        vm.selectedTab = MainTab.PELICULAS
                    },
                    colors = ButtonDefaults.buttonColors(containerColor = CineplanetColors.Crimson)
                ) {
                    Text("Explorar Cartelera", fontWeight = FontWeight.Bold)
                }
            }
        } else {
            LazyColumn(
                modifier = Modifier.fillMaxSize(),
                contentPadding = PaddingValues(16.dp),
                verticalArrangement = Arrangement.spacedBy(16.dp)
            ) {
                items(vm.purchasedPasses, key = { it.id }) { pass ->
                    GoogleWalletPassCard(pass = pass)
                }
            }
        }
    }
}
