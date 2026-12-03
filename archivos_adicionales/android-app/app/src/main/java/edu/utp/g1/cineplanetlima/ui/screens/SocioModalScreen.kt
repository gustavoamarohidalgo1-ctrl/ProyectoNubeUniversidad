package edu.utp.g1.cineplanetlima.ui.screens

import androidx.compose.foundation.background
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
import androidx.compose.foundation.layout.statusBarsPadding
import androidx.compose.foundation.rememberScrollState
import androidx.compose.foundation.shape.RoundedCornerShape
import androidx.compose.foundation.verticalScroll
import androidx.compose.material.icons.Icons
import androidx.compose.material.icons.rounded.Close
import androidx.compose.material3.Button
import androidx.compose.material3.ButtonDefaults
import androidx.compose.material3.HorizontalDivider
import androidx.compose.material3.Icon
import androidx.compose.material3.IconButton
import androidx.compose.material3.Surface
import androidx.compose.material3.Text
import androidx.compose.runtime.Composable
import androidx.compose.runtime.getValue
import androidx.compose.runtime.mutableIntStateOf
import androidx.compose.runtime.mutableStateOf
import androidx.compose.runtime.remember
import androidx.compose.runtime.setValue
import androidx.compose.ui.Alignment
import androidx.compose.ui.Modifier
import androidx.compose.ui.draw.clip
import androidx.compose.ui.graphics.Color
import androidx.compose.ui.text.font.FontWeight
import androidx.compose.ui.unit.dp
import androidx.compose.ui.unit.sp
import edu.utp.g1.cineplanetlima.data.MockCatalog
import edu.utp.g1.cineplanetlima.state.CineplanetViewModel
import edu.utp.g1.cineplanetlima.theme.CineplanetColors
import edu.utp.g1.cineplanetlima.ui.components.SocioDigitalCard
import edu.utp.g1.cineplanetlima.ui.components.SocioVisitsRing

@Composable
fun SocioModalScreen(
    vm: CineplanetViewModel,
    onClose: () -> Unit
) {
    var activeTab by remember { mutableIntStateOf(0) } // 0=Mi perfil, 1=Mis datos
    var lastRedeemedMessage by remember { mutableStateOf<String?>(null) }

    Column(
        modifier = Modifier
            .fillMaxSize()
            .background(CineplanetColors.Canvas)
            .navigationBarsPadding()
    ) {
        // White top bar matching official Socio Cineplanet modal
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
                IconButton(onClick = onClose) {
                    Icon(Icons.Rounded.Close, contentDescription = "Cerrar", tint = CineplanetColors.Navy)
                }
                Text(
                    text = "${vm.socioFirstName} ${vm.socioLastNamePaternal}",
                    color = CineplanetColors.Navy,
                    fontSize = 17.sp,
                    fontWeight = FontWeight.ExtraBold
                )
                Text(
                    text = "Socio",
                    color = CineplanetColors.Crimson,
                    fontSize = 12.sp,
                    fontWeight = FontWeight.Bold,
                    modifier = Modifier.padding(end = 12.dp)
                )
            }

            Row(modifier = Modifier.fillMaxWidth()) {
                listOf("Mi perfil", "Mis datos").forEachIndexed { idx, label ->
                    val selected = activeTab == idx
                    Column(
                        modifier = Modifier
                            .weight(1f)
                            .clickable { activeTab = idx },
                        horizontalAlignment = Alignment.CenterHorizontally
                    ) {
                        Text(
                            text = label,
                            color = if (selected) CineplanetColors.Crimson else CineplanetColors.TextSecondary,
                            fontSize = 14.sp,
                            fontWeight = if (selected) FontWeight.ExtraBold else FontWeight.SemiBold,
                            modifier = Modifier.padding(vertical = 12.dp)
                        )
                        Box(
                            modifier = Modifier
                                .fillMaxWidth()
                                .height(3.dp)
                                .background(if (selected) CineplanetColors.Crimson else Color.Transparent)
                        )
                    }
                }
            }
            HorizontalDivider(color = CineplanetColors.Divider)
        }

        Column(
            modifier = Modifier
                .weight(1f)
                .verticalScroll(rememberScrollState())
                .padding(16.dp),
            verticalArrangement = Arrangement.spacedBy(14.dp)
        ) {
            if (activeTab == 0) {
                SocioVisitsRing(
                    visits = vm.socioVisits2026,
                    progressFraction = vm.socioProgressFraction,
                    remainingForPlata = vm.visitsNeededForPlata
                )

                SocioDigitalCard(
                    holderName = "${vm.socioFirstName} ${vm.socioLastNamePaternal} ${vm.socioLastNameMaternal}",
                    points = vm.socioPoints
                )

                // Online points redemption
                Surface(shape = RoundedCornerShape(16.dp), color = CineplanetColors.White) {
                    Column(
                        modifier = Modifier
                            .fillMaxWidth()
                            .padding(14.dp),
                        verticalArrangement = Arrangement.spacedBy(10.dp)
                    ) {
                        Row(
                            modifier = Modifier.fillMaxWidth(),
                            horizontalArrangement = Arrangement.SpaceBetween,
                            verticalAlignment = Alignment.CenterVertically
                        ) {
                            Text("Mis Puntos y Beneficios", color = CineplanetColors.Navy, fontSize = 15.sp, fontWeight = FontWeight.ExtraBold)
                            Text("${vm.socioPoints} pts", color = CineplanetColors.Crimson, fontSize = 14.sp, fontWeight = FontWeight.Black)
                        }

                        lastRedeemedMessage?.let { msg ->
                            Box(
                                modifier = Modifier
                                    .fillMaxWidth()
                                    .clip(RoundedCornerShape(10.dp))
                                    .background(CineplanetColors.SuccessBg)
                                    .padding(10.dp)
                            ) {
                                Text(msg, color = CineplanetColors.SuccessGreen, fontSize = 12.sp, fontWeight = FontWeight.Bold)
                            }
                        }

                        MockCatalog.socioRewards.forEach { reward ->
                            val canRedeem = vm.socioPoints >= reward.pointsCost
                            Row(
                                modifier = Modifier
                                    .fillMaxWidth()
                                    .clip(RoundedCornerShape(12.dp))
                                    .background(CineplanetColors.Canvas)
                                    .padding(12.dp),
                                horizontalArrangement = Arrangement.SpaceBetween,
                                verticalAlignment = Alignment.CenterVertically
                            ) {
                                Column(modifier = Modifier.weight(1f)) {
                                    Text(reward.title, color = CineplanetColors.Navy, fontSize = 13.5.sp, fontWeight = FontWeight.Bold)
                                    Text(reward.subtitle, color = CineplanetColors.TextSecondary, fontSize = 11.5.sp)
                                }
                                Button(
                                    onClick = {
                                        val v = vm.redeemReward(reward)
                                        if (v != null) {
                                            lastRedeemedMessage = "Cupón ${v.code} generado (${reward.title})."
                                        }
                                    },
                                    enabled = canRedeem,
                                    colors = ButtonDefaults.buttonColors(containerColor = CineplanetColors.Navy),
                                    shape = RoundedCornerShape(10.dp)
                                ) {
                                    Text(reward.badge, fontSize = 11.sp, fontWeight = FontWeight.ExtraBold)
                                }
                            }
                        }
                    }
                }
            } else {
                // Mis datos (2-column grid matching official Cineplanet Socio Mis Datos, purely academic demo data)
                Surface(shape = RoundedCornerShape(16.dp), color = CineplanetColors.White) {
                    Column(
                        modifier = Modifier
                            .fillMaxWidth()
                            .padding(16.dp),
                        verticalArrangement = Arrangement.spacedBy(14.dp)
                    ) {
                        Text("Datos Socio Planet", color = CineplanetColors.Navy, fontSize = 15.sp, fontWeight = FontWeight.ExtraBold)
                        DataPairRow("Nombre", vm.socioFirstName, "Apellido Paterno", vm.socioLastNamePaternal)
                        DataPairRow("Apellido Materno", vm.socioLastNameMaternal, "DNI", vm.socioDocument)
                        DataPairRow("Nivel 2026", "Socio Clásico", "Cine Favorito", vm.selectedCinema.name)
                        HorizontalDivider(color = CineplanetColors.Divider)
                        Text("Datos de Contacto", color = CineplanetColors.Navy, fontSize = 15.sp, fontWeight = FontWeight.ExtraBold)
                        DataPairRow("Correo Electrónico", vm.socioEmail, "Celular", vm.socioPhone)
                    }
                }
            }
        }
    }
}

@Composable
private fun DataPairRow(l1: String, v1: String, l2: String, v2: String) {
    Row(modifier = Modifier.fillMaxWidth(), horizontalArrangement = Arrangement.spacedBy(12.dp)) {
        Column(modifier = Modifier.weight(1f)) {
            Text(l1, color = CineplanetColors.TextMuted, fontSize = 11.sp, fontWeight = FontWeight.SemiBold)
            Text(v1, color = CineplanetColors.TextPrimary, fontSize = 13.sp, fontWeight = FontWeight.Bold)
        }
        Column(modifier = Modifier.weight(1f)) {
            Text(l2, color = CineplanetColors.TextMuted, fontSize = 11.sp, fontWeight = FontWeight.SemiBold)
            Text(v2, color = CineplanetColors.TextPrimary, fontSize = 13.sp, fontWeight = FontWeight.Bold)
        }
    }
}
